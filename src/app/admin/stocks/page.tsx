import { standardColor } from "@/lib/brand";
import { requireAdmin } from "@/lib/admin";
import { updateStock } from "../actions";

export default async function Stocks({ searchParams }: { searchParams: Promise<{ low?: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { low } = await searchParams;
  let q = supabase.from("product_variants").select("id, color_name, color_hex, size, sku, stock, product:products(name)").order("stock");
  if (low) q = q.lte("stock", 5);
  const { data } = await q;
  type Row = { id: string; color_name: string; color_hex: string; size: string; sku: string | null; stock: number; product: { name: string } | null };
  const rows = ((data ?? []) as unknown as Row[]).filter(r => standardColor(r.color_name)).sort((a, b) => (a.product?.name ?? "").localeCompare(b.product?.name ?? "") || a.stock - b.stock);
  const total = rows.reduce((n, r) => n + r.stock, 0);
  return (
    <form action={updateStock}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-4xl">Stocks</h1>
          <p className="mt-2 text-sm text-noir/50">{rows.length} variantes · {total} pièces en stock</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={low ? "/admin/stocks" : "/admin/stocks?low=1"} className="btn btn-outline">{low ? "Tout afficher" : "Stock ≤ 5"}</a>
          <button className="btn btn-light">Enregistrer les stocks</button>
        </div>
      </div>
      <div className="mt-8 overflow-x-auto border border-line">
        <table className="admin-table w-full min-w-[640px]">
          <thead><tr><th>Produit</th><th>Couleur</th><th>Taille</th><th>SKU</th><th>Stock</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.product?.name}</td>
                <td><span className="mr-2 inline-block h-3 w-3 rounded-full border border-line align-middle" style={{ background: standardColor(r.color_name)?.hex }} />{standardColor(r.color_name)?.name}</td>
                <td>{r.size}</td>
                <td className="font-mono text-xs text-noir/50">{r.sku}</td>
                <td>
                  <input name={`stock:${r.id}`} type="number" min={0} defaultValue={r.stock} className={`input w-24 px-2 py-1.5 font-mono ${r.stock === 0 ? "border-[#e0566f]" : r.stock <= 3 ? "border-ocre" : ""}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </form>
  );
}
