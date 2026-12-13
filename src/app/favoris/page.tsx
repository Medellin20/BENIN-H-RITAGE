import type { Metadata } from "next";
import { getProducts } from "@/lib/catalog";
import { FavoritesGrid } from "@/components/shop/FavoritesGrid";

export const metadata: Metadata = { title: "Favoris" };

export default async function Favoris() {
  const products = await getProducts();
  return (
    <div className="mx-auto min-h-[70vh] max-w-[1600px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <p className="eyebrow text-ocre">Votre sélection</p>
      <h1 className="display mt-3 border-b border-line pb-10 text-5xl md:text-8xl">Favoris</h1>
      <FavoritesGrid products={products} />
    </div>
  );
}
