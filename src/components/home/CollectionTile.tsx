"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { BRAND } from "@/lib/brand";
import { designSvg } from "@/lib/designs";
import type { Collection } from "@/lib/types";

const LOOK: Record<string, { bg: string; art: string }> = {
  essentiels: { bg: BRAND.noir, art: "dots" },
  architecture: { bg: BRAND.terre, art: "blocks" },
  royaumes: { bg: BRAND.bordeaux, art: "agojie" },
};

export function CollectionTile({ collection, index }: { collection: Collection; index: number }) {
  const look = LOOK[collection.slug] ?? { bg: BRAND.vert, art: "damier" };
  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={`/boutique?collection=${collection.slug}`} className="group relative block aspect-[3/4] overflow-hidden border border-line" style={{ background: look.bg }}>
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full p-10 opacity-80 transition-transform duration-[1.4s] ease-[var(--ease-premium)] group-hover:scale-110 group-hover:rotate-[-3deg]">
          <g dangerouslySetInnerHTML={{ __html: designSvg(look.art, BRAND.ivoire, look.bg) }} />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6">
          <span className="font-mono text-xs text-ivoire/60">0{index + 1}</span>
          <h3 className="display mt-2 text-4xl">{collection.name}</h3>
          <p className="mt-2 max-w-xs text-sm text-ivoire/70">{collection.description}</p>
          <span className="eyebrow mt-5 inline-block border-b border-ivoire/40 pb-1 transition-colors group-hover:border-ocre group-hover:text-ocre">Explorer →</span>
        </div>
      </Link>
    </motion.div>
  );
}
