import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";
import { OrderTimeline } from "@/components/account/OrderTimeline";
import { OrderItems } from "@/components/account/OrderItems";
import { updateOrder } from "../../actions";

export default async function AdminCommande({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { id } = await params;
  const { data } = await supabase.from("orders").select("*, order_items(*), order_events(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order;
  const events = [...(o.order_events ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return (
    <div className="max-w-5xl">
      <Link href="/admin/commandes" className="eyebrow text-ivoire/50 hover:text-ivoire">← Commandes</Link>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="display text-4xl">{o.order_number}</h1>
        <p className="text-sm text-ivoire/60">{o.email} · {formatDate(o.created_at)}</p>
      </div>
      <div className="mt-8"><OrderTimeline status={o.status} events={events} /></div>

      <form action={updateOrder} className="mt-10 grid gap-4 border border-line p-6 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <input type="hidden" name="id" value={o.id} />
        <label className="block">
          <span className="eyebrow mb-2 block text-ivoire/50">Statut</span>
          <select name="status" defaultValue={o.status} className="input bg-noir">
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="eyebrow mb-2 block text-ivoire/50">N° de suivi transporteur</span>
          <input name="tracking_number" defaultValue={o.tracking_number ?? ""} className="input font-mono" />
        </label>
        <button className="btn btn-light">Mettre à jour</button>
      </form>

      <OrderItems order={o} />

      <div className="mt-12">
        <p className="eyebrow mb-4 text-ivoire/50">Historique</p>
        <ul className="space-y-2 text-sm">
          {events.map((e) => <li key={e.id}><span className="font-mono text-ivoire/50">{new Date(e.created_at).toLocaleString("fr-FR")}</span> — {STATUS_LABEL[e.status]}</li>)}
        </ul>
      </div>
    </div>
  );
}
