import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import { CURRENCY, TSHIRT_PRICE, shippingFor } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { findMotif, printedName } from "@/lib/motifs";
import { SEED_PRODUCTS } from "@/lib/seed";

type Body = {
  items: { variantId: string; motif?: string; quantity: number }[];
  customer: { email: string; full_name: string; phone: string; line1: string; city: string; country: string };
};


function checkoutError(step: string, error?: { code: string; message: string } | null) {
  console.error("[checkout]", step, error?.code, error?.message);
  return NextResponse.json({
    error: "Commande temporairement indisponible. Votre panier est conservé. Réessayez plus tard.",
  }, { status: 503 });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!Array.isArray(body?.items) || !body.items.length) return NextResponse.json({ error: "Panier vide." }, { status: 400 });
  const c = body.customer;
  if (!c?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) || !c.full_name || !c.line1 || !c.city || !c.phone) {
    return NextResponse.json({ error: "Coordonnées de livraison incomplètes." }, { status: 400 });
  }
  const items = body.items.filter((i) => i && typeof i.variantId === "string" && (i.motif === undefined || findMotif(i.motif)) && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20);
  if (items.length !== body.items.length || new Set(items.map(i => JSON.stringify([i.variantId, i.motif]))).size !== items.length) return NextResponse.json({ error: "Panier invalide." }, { status: 400 });

  const quantities = new Map<string, number>();
  for (const item of items) {
    quantities.set(item.variantId, (quantities.get(item.variantId) ?? 0) + item.quantity);
  }

  // ── Mode démo : aucune base configurée → commande simulée, aucun paiement réel
  if (!isSupabaseConfigured) {
    const known = items.every((i) => SEED_PRODUCTS.some((p) => p.variants.some((v) => v.id === i.variantId && v.stock >= quantities.get(i.variantId)!)));
    if (!known) return NextResponse.json({ error: "Article inconnu." }, { status: 400 });
    return NextResponse.json({ demo: true, orderNumber: `BH-DEMO-${Math.floor(1000 + Math.random() * 9000)}` });
  }

  const admin = getAdminSupabase();
  if (!admin) return checkoutError("configuration");

  // ── Disponibilité et stock relus en base : jamais ceux envoyés par le navigateur
  const { data: variants, error } = await admin
    .from("product_variants")
    .select("id, size, color_name, stock, product:products(id, name, price, is_active)")
    .in("id", items.map((i) => i.variantId));
  if (error) return checkoutError("stock", error);

  type Row = { id: string; size: string; color_name: string; stock: number; product: { id: string; name: string; price: number; is_active: boolean } };
  const rows = (variants ?? []) as unknown as Row[];
  const lines = [];
  for (const it of items) {
    const v = rows.find((r) => r.id === it.variantId);
    if (!v || !v.product?.is_active) return NextResponse.json({ error: "Un article n'est plus disponible." }, { status: 409 });
    if (v.stock < quantities.get(it.variantId)!) return NextResponse.json({ error: `Stock insuffisant pour ${v.product.name} (${v.size}).` }, { status: 409 });
    lines.push({ v, motif: it.motif, quantity: it.quantity });
  }
  const subtotal = lines.reduce((n, l) => n + TSHIRT_PRICE * l.quantity, 0);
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
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.v.product.id,
      variant_id: l.v.id,
      name: printedName(l.v.product.name, l.motif),
      color: l.v.color_name,
      size: l.v.size,
      unit_price: TSHIRT_PRICE,
      quantity: l.quantity,
    })),
  );

  if (lineError) {
    await admin.from("orders").delete().eq("id", order.id);
    return checkoutError("articles", lineError);
  }
  return NextResponse.json({ url: `/commande/succes?id=${order.id}` });
}
