import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatPrice } from "@/lib/format";
import { STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";

const FILTERS: (OrderStatus | "all")[] = ["all", "paid", "preparing", "shipped", "delivered", "pending", "cancelled"];

export default async function Commandes({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { status, q } = await searchParams;
  let query = supabase.from("orders").select("id, order_number, email, status, total, currency, created_at, shipping_address").order("created_at", { ascending: false }).limit(200);
  if (status && status !== "all") query = query.eq("status", status);
  if (q) query = query.or(`order_number.ilike.%${q.replace(/[%,()]/g, "")}%,email.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data } = await query;
  const rows = (data ?? []) as Order[];
  return (
    <>
      <h1 className="display text-4xl">Commandes</h1>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <Link key={f} href={f === "all" ? "/admin/commandes" : `/admin/commandes?status=${f}`} className={`border px-3 py-1.5 text-xs uppercase tracking-wider ${(status ?? "all") === f ? "border-ivoire bg-ivoire text-noir" : "border-ivoire/20"}`}>
            {f === "all" ? "Toutes" : STATUS_LABEL[f]}
          </Link>
        ))}
        <form className="ml-auto"><input name="q" defaultValue={q} placeholder="N° ou e-mail…" className="input w-56 py-2" /></form>
      </div>
      <div className="mt-6 overflow-x-auto border border-line">
        <table className="admin-table w-full min-w-[720px]">
          <thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Statut</th><th className="text-right">Total</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/commandes/${o.id}`} className="font-mono hover:text-ocre">{o.order_number}</Link></td>
                <td className="text-ivoire/60">{formatDate(o.created_at)}</td>
                <td>{o.shipping_address?.full_name ?? "—"}<span className="block text-xs text-ivoire/40">{o.email}</span></td>
                <td><span className="eyebrow">{STATUS_LABEL[o.status]}</span></td>
                <td className="text-right">{formatPrice(o.total, o.currency)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="text-ivoire/50">Aucune commande.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
