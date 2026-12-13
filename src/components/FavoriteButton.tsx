"use client";
import { Heart } from "lucide-react";
import { motion } from "framer-motion";
import { useFavorites } from "@/lib/store";
import { useHydrated } from "./useHydrated";
import { getBrowserSupabase } from "@/lib/supabase/client";
import clsx from "clsx";

/** Favoris : localStorage, synchronisés avec Supabase quand le client est connecté. */
export function FavoriteButton({ productId, className }: { productId: string; className?: string }) {
  const hydrated = useHydrated();
  const on = useFavorites((s) => s.ids.includes(productId));
  const toggle = useFavorites((s) => s.toggle);

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const nowOn = toggle(productId);
    const sb = getBrowserSupabase();
    if (!sb) return;
    const { data } = await sb.auth.getUser();
    if (!data.user) return;
    if (nowOn) await sb.from("favorites").upsert({ user_id: data.user.id, product_id: productId });
    else await sb.from("favorites").delete().eq("user_id", data.user.id).eq("product_id", productId);
  }

  const active = hydrated && on;
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={clsx("grid place-items-center rounded-full transition-colors", className)}
    >
      <Heart size={18} strokeWidth={1.6} className={clsx(active ? "fill-bordeaux stroke-bordeaux" : "")} />
    </motion.button>
  );
}
