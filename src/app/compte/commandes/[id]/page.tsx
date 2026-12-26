import { CopyOrderNumber } from "@/components/account/CopyOrderNumber";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { Order } from "@/lib/types";
import { OrderTimeline } from "@/components/account/OrderTimeline";
import { OrderItems } from "@/components/account/OrderItems";

export default async function CommandeDetail({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, user } = await getSessionUser();
  if (!supabase || !user) redirect("/connexion");
  const { id } = await params;
  const { data } = await supabase.from("orders").select("*, order_items(*), order_events(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  return (
    <div className="mx-auto max-w-[1000px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <Link href="/compte" className="eyebrow text-ivoire/50 hover:text-ivoire">← Mon compte</Link>
      <h1 className="select-all display mt-6 text-4xl md:text-6xl">{o.order_number}</h1>
      <CopyOrderNumber key={o.order_number} number={o.order_number} />
      <p className="mt-2 text-sm text-ivoire/60">Passée le {formatDate(o.created_at)}</p>
      <div className="mt-12"><OrderTimeline status={o.status} events={o.order_events} /></div>
      {o.tracking_number && <p className="mt-6 text-sm">N° de suivi transporteur : <span className="font-mono">{o.tracking_number}</span></p>}
      <OrderItems order={o} />
    </div>
  );
}
