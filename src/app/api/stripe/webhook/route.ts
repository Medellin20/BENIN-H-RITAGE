import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** Stripe → Supabase : la commande passe à « payée » et le stock est décrémenté (une seule fois). */
export async function POST(req: Request) {
  const stripe = getStripe();
  const admin = getAdminSupabase();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !admin || !secret) return NextResponse.json({ error: "Non configuré" }, { status: 503 });

  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig ?? "", secret);
  } catch (e) {
    return NextResponse.json({ error: `Signature invalide : ${(e as Error).message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object as Stripe.Checkout.Session;
    const orderId = s.metadata?.order_id;
    if (orderId && s.payment_status === "paid") {
      await admin.from("orders").update({ status: "paid" }).eq("id", orderId).eq("status", "pending");
      await admin.rpc("apply_order_stock", { p_order_id: orderId });
    }
  }
  if (event.type === "checkout.session.expired") {
    const s = event.data.object as Stripe.Checkout.Session;
    if (s.metadata?.order_id) await admin.from("orders").update({ status: "cancelled" }).eq("id", s.metadata.order_id).eq("status", "pending");
  }
  return NextResponse.json({ received: true });
}
