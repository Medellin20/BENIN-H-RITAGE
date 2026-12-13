"use client";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useFavorites } from "@/lib/store";
import { useHydrated } from "../useHydrated";
import { ProductCard } from "../ProductCard";

export function FavoritesGrid({ products }: { products: Product[] }) {
  const hydrated = useHydrated();
  const ids = useFavorites((s) => s.ids);
  if (!hydrated) return null;
  const list = products.filter((p) => ids.includes(p.id));
  if (!list.length)
    return (
      <div className="py-28 text-center">
        <p className="display text-3xl">Aucun favori pour l&apos;instant.</p>
        <p className="mt-3 text-sm text-ivoire/60">Touchez le cœur d&apos;une pièce pour la retrouver ici.</p>
        <Link href="/boutique" className="btn btn-light mt-8">Explorer la boutique</Link>
      </div>
    );
  return (
    <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-14 md:gap-x-6 lg:grid-cols-4">
      {list.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}
