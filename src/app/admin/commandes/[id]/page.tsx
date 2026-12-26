import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { formatOrderDate } from "@/lib/format";
import { STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";
import { OrderTimeline } from "@/components/account/OrderTimeline";
import { CopyOrderNumber } from "@/components/account/CopyOrderNumber";
import { OrderSummary } from "@/components/admin/OrderSummary";
import { updateOrder } from "../../actions";

export default async function AdminCommande({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { id } = await params;
  const { data, error } = await supabase.from("orders").select("*, order_items(*), order_events(*)").eq("id", id).maybeSingle();
  if (error) return <p role="alert">Lecture de la commande impossible. Vérifiez les droits Supabase.</p>;
  if (!data) notFound();
  const o = data as Order;
  const events = [...(o.order_events ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return (
    <div className="max-w-5xl [overflow-wrap:anywhere]">
      <Link href="/admin/commandes" className="eyebrow text-ivoire/50 hover:text-ivoire">← Commandes</Link>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="display select-all text-3xl md:text-4xl">{o.order_number}</h1>
        <p className="text-sm text-ivoire/60">{formatOrderDate(o.created_at)}</p>
      </div>
      <CopyOrderNumber number={o.order_number} />
      <OrderSummary order={o} />
      <div className="mt-8 hidden lg:block"><OrderTimeline status={o.status} events={events} /></div>

      <form action={updateOrder} className="mt-10 grid gap-4 border border-line p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
        <input type="hidden" name="id" value={o.id} />
        <label className="block min-w-0">
          <span className="eyebrow mb-2 block text-ivoire/50">Statut</span>
          <select name="status" defaultValue={o.status} className="input bg-noir">
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>
        <label className="block min-w-0">
          <span className="eyebrow mb-2 block text-ivoire/50">N° de suivi transporteur</span>
          <input name="tracking_number" defaultValue={o.tracking_number ?? ""} className="input font-mono" />
        </label>
        <button className="btn btn-light">Mettre à jour</button>
      </form>


      <div className="mt-12">
        <p className="eyebrow mb-4 text-ivoire/50">Historique</p>
        <ul className="space-y-2 text-sm">
          {events.map((e) => <li key={e.id}><span className="font-mono text-ivoire/50">{formatOrderDate(e.created_at)}</span> — {STATUS_LABEL[e.status]}</li>)}
        </ul>
      </div>
    </div>
  );
}
