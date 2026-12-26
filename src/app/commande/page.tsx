import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { getSessionUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Commande" };

export default async function Commande() {
  const { user, profile } = await getSessionUser();
  return (
    <div className="mx-auto max-w-[1300px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="eyebrow text-ocre">Dépôt MoMo</p>
      <h1 className="display mt-3 text-5xl md:text-7xl">Commande</h1>
      <CheckoutForm demo={!isSupabaseConfigured} defaults={{ email: user?.email ?? "", full_name: profile?.full_name ?? "", phone: profile?.phone ?? "" }} />
    </div>
  );
}
