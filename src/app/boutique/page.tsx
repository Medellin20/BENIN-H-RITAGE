import type { Metadata } from "next";
import { getAllColors, getCollections, getProducts, type CatalogFilters } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Filters } from "@/components/shop/Filters";

export const metadata: Metadata = { title: "Boutique", description: "Tous les T-shirts BENIN HÉRITAGE : Essentiels, Architecture, Royaumes." };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function Boutique({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const filters: CatalogFilters = {
    q: str("q"),
    collection: str("collection"),
    color: str("color"),
    size: str("size"),
    max: str("max") ? Number(str("max")) : undefined,
    sort: (str("sort") as CatalogFilters["sort"]) ?? "new",
    inStock: str("stock") === "1",
  };
  const [products, collections, colors] = await Promise.all([getProducts(filters), getCollections(), getAllColors()]);
  const current = collections.find((c) => c.slug === filters.collection);

  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <header className="mb-10 flex flex-col justify-between gap-6 border-b border-line pb-10 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-ocre">{current ? "Collection" : "Boutique"}</p>
          <h1 className="display mt-3 text-5xl md:text-8xl">{current?.name ?? "Tout voir"}</h1>
          {current?.description && <p className="mt-4 max-w-lg text-sm text-ivoire/60">{current.description}</p>}
        </div>
        <p className="font-mono text-xs text-ivoire/50">
          {products.length} pièce{products.length > 1 ? "s" : ""}
        </p>
      </header>
      <Filters collections={collections} colors={colors} focusSearch={str("focus") === "search"} />
      {products.length === 0 ? (
        <div className="py-32 text-center">
          <p className="display text-3xl">Aucune pièce ne correspond.</p>
          <p className="mt-3 text-sm text-ivoire/60">Essayez d&apos;élargir vos filtres.</p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-14 md:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
