import { standardColor } from "@/lib/brand";
import { shirtMotif } from "@/lib/motifs";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatPrice, TSHIRT_PRICE } from "@/lib/format";
import { TShirtArt } from "@/components/TShirtArt";
import { ActiveToggle } from "@/components/admin/ActiveToggle";

export default async function AdminProduits() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { data } = await supabase
    .from("products")
    .select("id, slug, name, price, design, is_active, featured, collection:collections(name), variants:product_variants(stock, color_hex, color_name)")
    .order("created_at", { ascending: false });
  type Row = { id: string; slug: string; name: string; price: number; design: string; is_active: boolean; featured: boolean; collection: { name: string } | null; variants: { stock: number; color_name: string; color_hex: string }[] };
  const rows = (data ?? []) as unknown as Row[];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl">Produits</h1>
        <Link href="/admin/produits/nouveau" className="btn btn-light">+ Nouveau produit</Link>
      </div>
      <div className="mt-8 overflow-x-auto border border-line">
        <table className="admin-table w-full min-w-[720px]">
          <thead><tr><th></th><th>Produit</th><th>Collection</th><th>Prix</th><th>Stock total</th><th>En ligne</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => {
              const variants = p.variants.filter(v => standardColor(v.color_name));
              const stock = variants.reduce((n, v) => n + v.stock, 0);
              return (
                <tr key={p.id}>
                  <td className="w-16"><div className="h-12 w-12 bg-ink-2 p-0.5"><TShirtArt color={variants[0]?.color_hex ?? "#0A0A0A"} design={shirtMotif(p.design, variants[0]?.color_hex ?? "#0A0A0A").id} id={`adm-${p.id}`} /></div></td>
                  <td><p className="font-medium">{p.name}</p><p className="font-mono text-xs text-noir/40">{p.slug}{p.featured && " · ★ mis en avant"}</p></td>
                  <td className="text-noir/60">{p.collection?.name ?? "—"}</td>
                  <td>{formatPrice(TSHIRT_PRICE)}</td>
                  <td className={stock === 0 ? "text-[#e0566f]" : stock < 15 ? "text-ocre" : ""}>{stock}</td>
                  <td><ActiveToggle id={p.id} active={p.is_active} /></td>
                  <td className="text-right"><Link href={`/admin/produits/${p.id}`} className="text-ocre hover:underline">Modifier</Link></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={7} className="text-noir/50">Aucun produit. Importez le catalogue de lancement avec supabase/seed.sql.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
