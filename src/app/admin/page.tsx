import { standardColor } from "@/lib/brand";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatPrice } from "@/lib/format";
import { STATUS_LABEL, type Order } from "@/lib/types";
import { SalesChart } from "@/components/admin/SalesChart";

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const since = new Date(Date.now() - 29 * 86400000);
  since.setHours(0, 0, 0, 0);
  const [{ data: orders, error: ordersError }, { data: lowStock }, { count: productCount }] = await Promise.all([
    supabase.from("orders").select("id, order_number, email, status, total, currency, created_at").order("created_at", { ascending: false }).limit(500),
    supabase.from("product_variants").select("id, color_name, size, stock, product:products(name, slug)").in("color_name", ["Blanc", "Noir", "Noir Encre", "Ivoire Calicot"]).lte("stock", 3).order("stock").limit(12),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);
  if (ordersError) return <p role="alert">Lecture des commandes impossible. Vérifiez les droits Supabase de l’administration.</p>;
  const all = (orders ?? []) as Order[];
  const paid = all.filter((o) => !["pending", "cancelled"].includes(o.status));
  const revenue = paid.reduce((n, o) => n + o.total, 0);
  const last30 = paid.filter((o) => new Date(o.created_at) >= since);
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(since.getTime() + i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = last30.filter((o) => o.created_at.slice(0, 10) === key);
    return { day: key, revenue: dayOrders.reduce((n, o) => n + o.total, 0), orders: dayOrders.length };
  });
  const toShip = all.filter((o) => o.status === "paid" || o.status === "preparing").length;

  const kpis = [
    ["Chiffre d'affaires", formatPrice(revenue)],
    ["CA 30 jours", formatPrice(last30.reduce((n, o) => n + o.total, 0))],
    ["Commandes payées", String(paid.length)],
    ["Panier moyen", formatPrice(paid.length ? Math.round(revenue / paid.length) : 0)],
    ["À expédier", String(toShip)],
    ["Produits", String(productCount ?? 0)],
  ];

  return (
    <>
      <h1 className="display text-4xl">Vue d&apos;ensemble</h1>
      <div className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 xl:grid-cols-6">
        {kpis.map(([l, v]) => (
          <div key={l} className="bg-[#ffffff] p-3 [overflow-wrap:anywhere]">
            <p className="eyebrow text-noir/50">{l}</p>
            <p className="mt-3 text-lg font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 border border-line p-6">
        <p className="eyebrow mb-6 text-noir/50">Ventes — 30 derniers jours</p>
        <SalesChart data={days} />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="overflow-x-auto border border-line">
          <div className="flex items-center justify-between p-5"><p className="eyebrow text-noir/50">Dernières commandes</p><Link href="/admin/commandes" className="text-xs text-ocre">Tout voir →</Link></div>
          <table className="admin-table w-full">
            <tbody>
              {all.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/commandes/${o.id}`} className="font-mono hover:text-ocre">{o.order_number}</Link></td>
                  <td className="text-noir/60">{formatDate(o.created_at)}</td>
                  <td><span className="eyebrow">{STATUS_LABEL[o.status]}</span></td>
                  <td className="text-right">{formatPrice(o.total, o.currency)}</td>
                </tr>
              ))}
              {!all.length && <tr><td className="text-noir/50">Aucune commande.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto border border-line">
          <div className="flex items-center justify-between p-5"><p className="eyebrow text-noir/50">Stock faible (≤ 3)</p><Link href="/admin/stocks" className="text-xs text-ocre">Gérer →</Link></div>
          <table className="admin-table w-full">
            <tbody>
              {(lowStock as unknown as { id: string; color_name: string; size: string; stock: number; product: { name: string } }[] | null)?.map((v) => (
                <tr key={v.id}>
                  <td>{v.product?.name}</td>
                  <td className="text-noir/60">{standardColor(v.color_name)?.name} · {v.size}</td>
                  <td className={`text-right font-mono ${v.stock === 0 ? "text-[#e0566f]" : "text-ocre"}`}>{v.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
