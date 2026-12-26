import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatOrderDate, formatPrice } from "@/lib/format";
import { STATUS_LABEL, type Order, type OrderStatus } from "@/lib/types";

const FILTERS: (OrderStatus | "all")[] = ["all", "pending", "paid", "preparing", "shipped", "delivered", "cancelled"];
const PAGE_SIZE = 25;

export default async function Commandes({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const status = FILTERS.find(f => f === params.status) ?? "all";
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = Math.max(1, parseInt(params.page ?? "", 10) || 1);
  const start = (page - 1) * PAGE_SIZE;
  const url = (filter: string, number = 1) =>
    "/admin/commandes?" + new URLSearchParams({ status: filter, q, page: String(number) });

  let query = supabase.from("orders")
    .select("id,order_number,email,status,total,currency,created_at,shipping_address,order_items(id,name,color,size,quantity)", { count: "exact" })
    .order("created_at", { ascending: false }).order("id").range(start, start + PAGE_SIZE - 1);
  if (status !== "all") query = query.eq("status", status);
  if (q) {
    const term = q.replace(/[^\p{L}\p{M}\p{N}@.+ '-]/gu, "");
    const fields = ["order_number", "email", "shipping_address->>full_name", "shipping_address->>phone", "shipping_address->>city"];
    query = query.or(fields.map(field => `${field}.ilike."%${term}%"`).join(","));
  }
  const { data, count, error } = await query;
  const rows = (data ?? []) as unknown as Order[];

  return (
    <>
      <h1 className="display text-4xl">Commandes</h1>
      <form className="mt-6 flex max-w-2xl flex-wrap gap-2">
        <input type="hidden" name="status" value={status} />
        <input name="q" defaultValue={q} aria-label="Rechercher une commande" placeholder="N°, nom, téléphone, e-mail ou ville" className="input min-w-0 flex-[1_1_260px]" />
        <button className="btn btn-light">Rechercher</button>
        {q && <Link href="/admin/commandes" className="self-center p-2 text-sm underline">Réinitialiser</Link>}
      </form>
      <nav aria-label="Statut" className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <Link key={f} href={url(f)} className={`border px-3 py-2 text-sm ${status === f ? "border-ivoire bg-ivoire text-noir" : "border-line"}`}>
            {f === "all" ? "Toutes" : STATUS_LABEL[f]}
          </Link>
        ))}
      </nav>
      {error ? <p role="alert" className="mt-8 text-ocre">Impossible de charger les commandes. Vérifiez les droits Supabase de l’administration.</p> : (
        <>
          <p className="my-5 text-sm text-ivoire/60">{count} commande{count === 1 ? "" : "s"} · Heure du Bénin</p>
          <ul className="divide-y divide-line border-y border-line">
            {rows.map(o => (
              <li key={o.id}>
                <Link href={`/admin/commandes/${o.id}`} className="grid gap-3 py-5 text-sm [overflow-wrap:anywhere] hover:bg-white/5 lg:grid-cols-[1fr_1.25fr_1.6fr_1fr]">
                  <div><strong className="font-mono text-ocre">{o.order_number}</strong><p className="mt-1 text-ivoire/70">{formatOrderDate(o.created_at)}</p></div>
                  <div><strong>{o.shipping_address?.full_name}</strong><p>{o.shipping_address?.phone}</p><p className="text-ivoire/70">{o.email}</p><p>{o.shipping_address?.city}</p></div>
                  <div className="space-y-2">{o.order_items?.map(it => (
                    <div key={it.id}>{it.quantity} × {it.name}<p className="text-ivoire/70">{it.color} · {it.size}</p></div>
                  ))}</div>
                  <div className="lg:text-right"><strong>{formatPrice(o.total, o.currency)}</strong><p>{STATUS_LABEL[o.status]}</p><p className="mt-2 text-ocre">Voir le détail →</p></div>
                </Link>
              </li>
            ))}
          </ul>
          {!rows.length && <p className="py-5">Aucune commande pour cette sélection.</p>}
          <nav aria-label="Pages" className="mt-6 flex flex-wrap justify-between gap-3">
            {page > 1 && <Link href={url(status, page - 1)}>← Précédente</Link>}
            {start + rows.length < (count ?? 0) && <Link href={url(status, page + 1)}>Suivante →</Link>}
          </nav>
        </>
      )}
    </>
  );
}
