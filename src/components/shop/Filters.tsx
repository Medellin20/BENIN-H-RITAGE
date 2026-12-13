"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SIZES } from "@/lib/brand";
import type { Collection } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import clsx from "clsx";

const SORTS = [
  ["new", "Nouveautés"],
  ["price-asc", "Prix croissant"],
  ["price-desc", "Prix décroissant"],
  ["name", "A → Z"],
] as const;

export function Filters({ collections, colors, focusSearch }: { collections: Collection[]; colors: { name: string; hex: string }[]; focusSearch?: boolean }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearch) inputRef.current?.focus();
  }, [focusSearch]);

  function set(key: string, value: string | null) {
    const next = new URLSearchParams(sp.toString());
    next.delete("focus");
    if (value === null || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    start(() => router.push(`/boutique?${next.toString()}`, { scroll: false }));
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if ((sp.get("q") ?? "") !== q) set("q", q || null);
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const activeCount = ["collection", "color", "size", "max", "stock"].filter((k) => sp.get(k)).length;
  const max = sp.get("max");

  return (
    <div className={clsx("transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 items-center gap-3 border border-ivoire/20 px-4 py-2.5 focus-within:border-ocre md:max-w-sm">
          <Search size={16} className="opacity-60" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une pièce, un motif…" className="w-full bg-transparent text-sm outline-none placeholder:text-ivoire/40" />
        </label>
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 border border-ivoire/20 px-4 py-2.5 text-sm hover:border-ivoire">
          <SlidersHorizontal size={16} /> Filtres {activeCount > 0 && <span className="rounded-full bg-bordeaux px-1.5 text-xs">{activeCount}</span>}
        </button>
        <div className="flex gap-1 overflow-x-auto">
          <Chip active={!sp.get("collection")} onClick={() => set("collection", null)}>Tout</Chip>
          {collections.map((c) => (
            <Chip key={c.slug} active={sp.get("collection") === c.slug} onClick={() => set("collection", c.slug)}>
              {c.name}
            </Chip>
          ))}
        </div>
        <select
          value={sp.get("sort") ?? "new"}
          onChange={(e) => set("sort", e.target.value === "new" ? null : e.target.value)}
          className="ml-auto border border-ivoire/20 bg-noir px-3 py-2.5 text-sm outline-none"
          aria-label="Trier"
        >
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-8 border-b border-line py-8 md:grid-cols-4">
              <div>
                <p className="eyebrow mb-3 text-ivoire/50">Couleur</p>
                <div className="flex flex-wrap gap-2">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => set("color", c.name)}
                      title={c.name}
                      aria-label={c.name}
                      className="h-8 w-8 rounded-full border border-ivoire/30"
                      style={{ background: c.hex, outline: sp.get("color") === c.name ? "2px solid #C58B2A" : "none", outlineOffset: 3 }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-3 text-ivoire/50">Taille disponible</p>
                <div className="flex flex-wrap gap-1">
                  {SIZES.map((s) => (
                    <Chip key={s} active={sp.get("size") === s} onClick={() => set("size", s)}>{s}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-3 text-ivoire/50">Prix max : {max ? formatPrice(Number(max)) : "—"}</p>
                <input
                  type="range"
                  min={20000}
                  max={35000}
                  step={1000}
                  defaultValue={max ?? 35000}
                  onMouseUp={(e) => set("max", (e.target as HTMLInputElement).value)}
                  onTouchEnd={(e) => set("max", (e.target as HTMLInputElement).value)}
                  onKeyUp={(e) => set("max", (e.target as HTMLInputElement).value)}
                  className="w-full accent-[#C58B2A]"
                />
              </div>
              <div className="flex flex-col gap-3">
                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={sp.get("stock") === "1"} onChange={() => set("stock", "1")} className="accent-[#C58B2A]" /> En stock uniquement
                </label>
                {activeCount > 0 && (
                  <button onClick={() => start(() => router.push("/boutique"))} className="flex items-center gap-1 text-sm text-ocre">
                    <X size={14} /> Réinitialiser
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={clsx("whitespace-nowrap border px-3.5 py-2 text-xs uppercase tracking-wider transition-colors", active ? "border-ivoire bg-ivoire text-noir" : "border-ivoire/20 hover:border-ivoire")}>
      {children}
    </button>
  );
}
