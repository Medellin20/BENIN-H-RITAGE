import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { getServerSupabase } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { CURRENCY, ZERO_DECIMAL, shippingFor } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SEED_PRODUCTS } from "@/lib/seed";

type Body = {
  items: { variantId: string; quantity: number }[];
  customer: { email: string; full_name: string; phone: string; line1: string; city: string; country: string };
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!body?.items?.length) return NextResponse.json({ error: "Panier vide." }, { status: 400 });
  const c = body.customer;
  if (!c?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) || !c.full_name || !c.line1 || !c.city || !c.phone) {
    return NextResponse.json({ error: "Coordonnées de livraison incomplètes." }, { status: 400 });
  }
  const items = body.items.filter((i) => Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity <= 20);

  // ── Mode démo : aucune base configurée → commande simulée, aucun paiement réel
  if (!isSupabaseConfigured) {
    const known = items.every((i) => SEED_PRODUCTS.some((p) => p.variants.some((v) => v.id === i.variantId)));
    if (!known) return NextResponse.json({ error: "Article inconnu." }, { status: 400 });
    return NextResponse.json({ demo: true, orderNumber: `BH-DEMO-${Math.floor(1000 + Math.random() * 9000)}` });
  }

  const admin = getAdminSupabase();
  if (!admin) return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY manquante côté serveur." }, { status: 500 });

  // ── Prix et stock relus en base : jamais ceux envoyés par le navigateur
  const { data: variants, error } = await admin
    .from("product_variants")
    .select("id, size, color_name, stock, product:products(id, name, price, is_active)")
    .in("id", items.map((i) => i.variantId));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  type Row = { id: string; size: string; color_name: string; stock: number; product: { id: string; name: string; price: number; is_active: boolean } };
  const rows = (variants ?? []) as unknown as Row[];
  const lines = [];
  for (const it of items) {
    const v = rows.find((r) => r.id === it.variantId);
    if (!v || !v.product?.is_active) return NextResponse.json({ error: "Un article n'est plus disponible." }, { status: 409 });
    if (v.stock < it.quantity) return NextResponse.json({ error: `Stock insuffisant pour ${v.product.name} (${v.size}).` }, { status: 409 });
    lines.push({ v, quantity: it.quantity });
  }
  const subtotal = lines.reduce((n, l) => n + l.v.product.price * l.quantity, 0);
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
  if (oErr || !order) return NextResponse.json({ error: oErr?.message ?? "Création de commande impossible." }, { status: 500 });

  await admin.from("order_items").insert(
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.v.product.id,
      variant_id: l.v.id,
      name: l.v.product.name,
      color: l.v.color_name,
      size: l.v.size,
      unit_price: l.v.product.price,
      quantity: l.quantity,
    })),
  );

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Paiement non configuré (STRIPE_SECRET_KEY manquante). La commande est enregistrée en attente.", orderNumber: order.order_number }, { status: 503 });
  }

  const unit = (n: number) => (ZERO_DECIMAL.includes(CURRENCY) ? n : n * 100);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: c.email,
    client_reference_id: order.id,
    metadata: { order_id: order.id, order_number: order.order_number },
    line_items: [
      ...lines.map((l) => ({
        quantity: l.quantity,
        price_data: {
          currency: CURRENCY.toLowerCase(),
          unit_amount: unit(l.v.product.price),
          product_data: { name: `${l.v.product.name} — ${l.v.color_name} / ${l.v.size}` },
        },
      })),
      ...(shipping > 0
        ? [{ quantity: 1, price_data: { currency: CURRENCY.toLowerCase(), unit_amount: unit(shipping), product_data: { name: "Livraison" } } }]
        : []),
    ],
    success_url: `${SITE}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE}/commande?annule=1`,
  });

  await admin.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
  return NextResponse.json({ url: session.url });
}
