import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { ClearCart } from "@/components/shop/ClearCart";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Merci" };

export default async function Succes({ searchParams }: { searchParams: Promise<{ session_id?: string; demo?: string }> }) {
  const sp = await searchParams;
  let orderNumber = sp.demo ?? null;
  if (sp.session_id) {
    const admin = getAdminSupabase();
    const { data } = admin ? await admin.from("orders").select("order_number").eq("stripe_session_id", sp.session_id).maybeSingle() : { data: null };
    orderNumber = data?.order_number ?? null;
  }
  return (
    <div className="grid min-h-[80vh] place-items-center px-5 pt-32 text-center">
      <ClearCart />
      <div>
        <Logo className="mx-auto w-40 text-ivoire" />
        <h1 className="display mt-12 text-5xl md:text-7xl">Merci.</h1>
        <p className="mx-auto mt-6 max-w-md text-ivoire/70">
          Votre commande{orderNumber && <> <strong className="font-mono text-ivoire">{orderNumber}</strong></>} est confirmée. Conservez ce numéro pour suivre votre colis.
          {sp.demo && " (Commande de démonstration : aucun paiement prélevé.)"}
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/suivi" className="btn btn-light">Suivre ma commande</Link>
          <Link href="/boutique" className="btn btn-outline">Continuer</Link>
        </div>
      </div>
    </div>
  );
}
