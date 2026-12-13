import { NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** Suivi public : numéro de commande + e-mail doivent correspondre. */
export async function POST(req: Request) {
  const { orderNumber, email } = await req.json().catch(() => ({}));
  if (typeof orderNumber !== "string" || typeof email !== "string") return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  const admin = getAdminSupabase();
  if (!admin) return NextResponse.json({ error: "Le suivi nécessite la configuration Supabase." }, { status: 503 });
  const { data } = await admin
    .from("orders")
    .select("id, order_number, status, total, currency, created_at, updated_at, tracking_number, shipping_address, order_items(id,name,color,size,quantity,unit_price), order_events(id,status,note,created_at)")
    .eq("order_number", orderNumber.trim().toUpperCase())
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (!data) return NextResponse.json({ error: "Aucune commande ne correspond à ces informations." }, { status: 404 });
  return NextResponse.json({ order: data });
}
