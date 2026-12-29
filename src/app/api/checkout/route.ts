import sharp from "sharp";
import { SIZES, standardColor } from "@/lib/brand";
import { DESIGN_NAME, DESIGN_PRICE, palette, type Custom } from "@/lib/custom";
import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import { CURRENCY, TSHIRT_PRICE, shippingFor } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { findMotif, printedName } from "@/lib/motifs";
import { SEED_PRODUCTS } from "@/lib/seed";

type Body = {
  items: { custom?: Custom; variantId: string; motif?: string; quantity: number }[];
  customer: { email: string; full_name: string; phone: string; line1: string; city: string; country: string };
};


function checkoutError(step: string, error?: { code: string; message: string } | null) {
  console.error("[checkout]", step, error?.code, error?.message);
  return NextResponse.json({
    error: "Commande temporairement indisponible. Votre panier est conservé. Réessayez plus tard.",
  }, { status: 503 });
}

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > 3000000) {
    return NextResponse.json({ error: "Panier trop volumineux." }, { status: 413 });
  }
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!Array.isArray(body?.items) || !body.items.length) return NextResponse.json({ error: "Panier vide." }, { status: 400 });
  const c = body.customer;
  if (!c?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) || !c.full_name || !c.line1 || !c.city || !c.phone) {
    return NextResponse.json({ error: "Coordonnées de livraison incomplètes." }, { status: 400 });
  }
  const items = body.items.filter((i) => i && typeof i.variantId === "string" && (i.motif === undefined || findMotif(i.motif)) && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20);
  if (items.length !== body.items.length || new Set(items.map(i => JSON.stringify([i.variantId, i.motif]))).size !== items.length) return NextResponse.json({ error: "Panier invalide." }, { status: 400 });

  const invalid = () => NextResponse.json({ error: "Personnalisation invalide." }, { status: 400 });
  const quantities = new Map<string, number>();
  const files = new Map<string, Buffer>();
  const lines = [];
  let bytes = 0;
  for (const item of items) {
    if (!item.variantId.startsWith("design-")) {
      if (item.custom !== undefined) return invalid();
      quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
      continue;
    }
    const d = item.custom;
    if (!d || item.motif || !SIZES.includes(d.size) || !palette.some(([name]) => name === d.color)
      || !Number.isInteger(d.width) || d.width < 60 || d.width > 190
      || !Number.isInteger(d.top) || d.top < 70 || d.top > 200
      || typeof d.image !== "string" || !d.image.startsWith("data:image/webp;base64,")
      || d.image.length > 1900000 || (bytes += d.image.length) > 2200000) return invalid();
    const id = crypto.randomUUID();
    try {
      const source = sharp(Buffer.from(d.image.slice(23), "base64"), { limitInputPixels: 1800 ** 2 });
      if ((await source.metadata()).format !== "webp") return invalid();
      const file = await source.webp({ lossless: true }).toBuffer();
      if (file.length > 2000000) {
        files.set(id, await source.webp({ quality: 93 }).toBuffer());
      } else files.set(id, file);
    } catch { return invalid(); }
    lines.push({ id, product_id: null, variant_id: null,
      name: DESIGN_NAME + " · Face · " + d.width + " × " + d.width + " à y=" + d.top + " (gabarit 420 × 440)",
      size: d.size, color: d.color, quantity: item.quantity, unit_price: DESIGN_PRICE });
  }

  const standard = items.filter(i => !i.custom);
  if (!isSupabaseConfigured) {
    const known = standard.every(i => SEED_PRODUCTS.some(p => p.variants.some(v => v.id === i.variantId && v.stock >= quantities.get(i.variantId)!)));
    if (!known) return NextResponse.json({ error: "Article inconnu." }, { status: 400 });
    const subtotal = items.reduce((n,i) => n + (i.custom ? DESIGN_PRICE : TSHIRT_PRICE) * i.quantity, 0);
    return NextResponse.json({ demo: true, subtotal, shipping: shippingFor(subtotal), orderNumber: `BH-DEMO-${Math.floor(1000 + Math.random() * 9000)}` });
  }

  const admin = getAdminSupabase();
  if (!admin) return checkoutError("configuration");

  if (standard.length) {
    const { data, error } = await admin.from("product_variants")
      .select("id, size, color_name, stock, product:products(id, name, is_active)")
      .in("id", [...quantities.keys()]);
    if (error) return checkoutError("stock", error);
    type Row = { id: string; size: string; color_name: string; stock: number; product: { id: string; name: string; is_active: boolean } };
    const rows = (data ?? []) as unknown as Row[];
    for (const it of standard) {
      const v = rows.find(r => r.id === it.variantId);
      const color = v && standardColor(v.color_name);
      if (!color || !v?.product?.is_active) return NextResponse.json({ error: "Un article n'est plus disponible." }, { status: 409 });
      if (v.stock < quantities.get(it.variantId)!) return NextResponse.json({ error: `Stock insuffisant pour ${v.product.name} (${v.size}).` }, { status: 409 });
      lines.push({ id: crypto.randomUUID(), product_id: v.product.id, variant_id: v.id,
        name: printedName(v.product.name, it.motif), color: color.name, size: v.size,
        unit_price: TSHIRT_PRICE, quantity: it.quantity });
    }
  }
  const subtotal = lines.reduce((n, l) => n + l.unit_price * l.quantity, 0);
  const shipping = shippingFor(subtotal);

  const server = await getServerSupabase();
  const user = server ? (await server.auth.getUser()).data.user : null;

  const { data: order, error: oErr } = await admin
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      email: c.email.toLowerCase(),
      subtotal,
      shipping,
      total: subtotal + shipping,
      currency: CURRENCY,
      shipping_address: { full_name: c.full_name, phone: c.phone, line1: c.line1, city: c.city, country: c.country || "Bénin" },
    })
    .select("id, order_number")
    .single();
  if (oErr || !order) return checkoutError("commande", oErr);

  const bucket = admin.storage.from("designs");
  const uploaded: string[] = [];
  for (const [id, file] of files) {
    const path = order.id + "/" + id + ".webp";
    const { error } = await bucket.upload(path, file, { contentType: "image/webp" });
    if (error) {
      if (uploaded.length) await bucket.remove(uploaded);
      await admin.from("orders").delete().eq("id", order.id);
      return checkoutError("visuel");
    }
    uploaded.push(path);
  }
  const { error: lineError } = await admin.from("order_items").insert(
    lines.map(line => ({ ...line, order_id: order.id })),
  );

  if (lineError) {
    if (uploaded.length) await bucket.remove(uploaded);
    await admin.from("orders").delete().eq("id", order.id);
    return checkoutError("articles", lineError);
  }
  return NextResponse.json({ url: `/commande/succes?id=${order.id}` });
}
