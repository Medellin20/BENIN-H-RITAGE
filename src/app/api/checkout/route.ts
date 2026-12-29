import { SIZES, standardColor } from "@/lib/brand";
import { backMotifs, customName, DESIGN_PRICE, palette, type Custom } from "@/lib/custom";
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
  const lines = [];
  for (const item of items) {
    if (!item.variantId.startsWith("design-")) {
      if (item.custom !== undefined) return invalid();
      quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
      continue;
    }
    const d = item.custom;
    const color = palette.find(([name]) => name === d?.color);
    if (!d || !color || !SIZES.includes(d.size) || Object.keys(d).some(k => k !== "color" && k !== "size")
      || !item.motif || !backMotifs(color[1]).some(m => m.id === item.motif)) return invalid();
    lines.push({ id: crypto.randomUUID(), product_id: null, variant_id: null,
      name: customName(item.motif),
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

  const { error: lineError } = await admin.from("order_items").insert(
    lines.map(line => ({ ...line, order_id: order.id })),
  );

  if (lineError) {
    await admin.from("orders").delete().eq("id", order.id);
    return checkoutError("articles", lineError);
  }
  return NextResponse.json({ url: `/commande/succes?id=${order.id}` });
}
