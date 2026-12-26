import { CopyOrderNumber } from "@/components/account/CopyOrderNumber";
import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { MomoPayment } from "@/components/shop/MomoPayment";
import { STATUS_LABEL } from "@/lib/types";

export const metadata = { title: "Commande", robots: { index: false } };

export default async function Succes({ searchParams }: { searchParams: Promise<{ id?: string; demo?: string }> }) {
  const { id, demo } = await searchParams;
  const admin = id && /^[a-f0-9-]{36}$/i.test(id) ? getAdminSupabase() : null;
  const { data: order } = admin
    ? await admin.from("orders").select("order_number,total,status").eq("id", id).maybeSingle()
    : { data: null };

  return (
    <div className="mx-auto min-h-[80vh] max-w-xl px-5 pb-24 pt-32 text-center">
      <h1 className="display text-4xl">{order ? "Commande enregistrée" : demo ? "Commande simulée" : "Commande indisponible"}</h1>
      {order ? (
        <>
          <p className="select-all mt-4 font-mono">{order.order_number}</p>
          <CopyOrderNumber key={order.order_number} number={order.order_number} />
          {order.status === "pending" ? <MomoPayment total={order.total} /> : <p>{STATUS_LABEL[order.status as keyof typeof STATUS_LABEL]}</p>}
        </>
      ) : <p className="mt-4">{demo ? "Mode démo — aucun dépôt à effectuer." : "Vérifiez le suivi de votre commande avant tout dépôt."}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/suivi" className="btn btn-outline">Suivre ma commande</Link>
        <Link href="/boutique" className="btn btn-outline">Boutique</Link>
      </div>
    </div>
  );
}
