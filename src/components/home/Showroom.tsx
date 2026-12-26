"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Rotate3d } from "lucide-react";
import type { Product } from "@/lib/types";
import { shirtMotif } from "@/lib/motifs";
import { uniqueColors } from "../ProductCard";
import { formatPrice } from "@/lib/format";

const TeeViewer = dynamic(() => import("../three/TeeViewer"), { ssr: false });

export function Showroom({ products }: { products: Product[] }) {
  const [i, setI] = useState(0);
  const p = products[i];
  const colors = uniqueColors(p);
  const [color, setColor] = useState(colors[0].hex);

  return (
    <section className="relative overflow-hidden bg-ivoire text-noir">
      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-32">
        <div className="md:col-span-4">
          <p className="eyebrow text-bordeaux">Showroom 360°</p>
          <h2 className="display mt-4 text-5xl md:text-6xl">Tournez. Examinez. Adoptez.</h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-noir/70">
            Faites pivoter chaque pièce à 360°, zoomez sur l&apos;impression. Glissez pour tourner.
          </p>
          <ul className="mt-10 divide-y divide-noir/10 border-y border-noir/10">
            {products.map((prod, k) => (
              <li key={prod.id}>
                <button
                  onClick={() => {
                    setI(k);
                    setColor(uniqueColors(prod)[0].hex);
                  }}
                  className="group flex w-full items-center justify-between py-4 text-left"
                >
                  <span className={`display text-lg transition-colors ${k === i ? "text-bordeaux" : "text-noir/40 group-hover:text-noir"}`}>{prod.name}</span>
                  <span className="font-mono text-xs text-noir/50">{formatPrice(prod.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square md:col-span-8 md:aspect-auto md:min-h-[640px]">
          <div className="dot-grid absolute inset-0 text-noir/[0.07]" />
          <AnimatePresence mode="wait">
            <motion.div key={p.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <TeeViewer color={color} design={shirtMotif(p.design, color).id} />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-noir/60">
            <Rotate3d size={16} /> <span className="eyebrow">Glisser pour tourner</span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => setColor(c.hex)}
                  aria-label={c.name}
                  className="h-7 w-7 rounded-full border border-noir/20"
                  style={{ background: c.hex, outline: color === c.hex ? "1px solid #0A0A0A" : "none", outlineOffset: 3 }}
                />
              ))}
            </div>
            <Link href={{ pathname: `/produit/${p.slug}`, query: { couleur: color } }} className="btn btn-dark">
              Voir {p.name}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
