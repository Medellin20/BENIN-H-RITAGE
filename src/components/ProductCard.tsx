"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { TShirtArt } from "./TShirtArt";
import { FavoriteButton } from "./FavoriteButton";
import { Price } from "./Price";

export function uniqueColors(p: Product) {
  const m = new Map<string, string>();
  p.variants.forEach((v) => m.set(v.color_name, v.color_hex));
  return [...m].map(([name, hex]) => ({ name, hex }));
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const colors = uniqueColors(product);
  const [active, setActive] = useState(colors[0]?.hex ?? "#0A0A0A");
  const [hover, setHover] = useState(false);
  const stock = product.variants.reduce((n, v) => n + v.stock, 0);
  const isNew = Date.now() - new Date(product.created_at).getTime() < 1000 * 60 * 60 * 24 * 30;

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={`/produit/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-ink-2">
        <div className="dot-grid absolute inset-0 text-ivoire/[0.05]" />
        {product.images[0] ? (
          <Image src={product.images[0]} alt={product.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-premium)] group-hover:scale-105" />
        ) : (
          <motion.div className="absolute inset-[10%]" animate={{ scale: hover ? 1.05 : 1, rotate: hover ? -1.5 : 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <TShirtArt color={active} design={product.design} view={hover ? "detail" : "front"} id={`card-${product.id}`} className="drop-shadow-[0_30px_40px_rgba(0,0,0,.5)]" />
          </motion.div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {isNew && <span className="eyebrow bg-ivoire px-2 py-1 text-noir">Nouveau</span>}
          {product.compare_at_price && <span className="eyebrow bg-bordeaux px-2 py-1">Offre</span>}
          {stock === 0 && <span className="eyebrow bg-noir px-2 py-1">Épuisé</span>}
        </div>
        <FavoriteButton productId={product.id} className="absolute right-3 top-3 h-9 w-9 bg-noir/40 backdrop-blur" />
        <span className="eyebrow absolute bottom-3 left-3 translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          Voir la pièce →
        </span>
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base uppercase tracking-wide">{product.name}</h3>
          <p className="mt-0.5 text-xs text-ivoire/50">{product.collection?.name}</p>
        </div>
        <Price amount={product.price} compareAt={product.compare_at_price} className="text-sm" />
      </div>
      <div className="mt-3 flex gap-2">
        {colors.map((c) => (
          <button
            key={c.hex}
            aria-label={c.name}
            title={c.name}
            onMouseEnter={() => setActive(c.hex)}
            onClick={() => setActive(c.hex)}
            className="h-4 w-4 rounded-full border border-ivoire/30 outline-offset-2 transition-transform hover:scale-125"
            style={{ background: c.hex, outline: active === c.hex ? "1px solid #F4F0E8" : "none" }}
          />
        ))}
      </div>
    </motion.article>
  );
}
