"use client";
import { standardColor } from "./brand";
import { findMotif } from "./motifs";
import { TSHIRT_PRICE } from "./format";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  custom?: import("./custom").Custom;
  key: string; // Variante et motif
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  design: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  quantity: number;
  maxStock: number;
};

export function availableStock(lines: CartLine[], line: Pick<CartLine, "maxStock" | "variantId">) {
  return Math.max(0, line.maxStock - lines.reduce((n, l) => l.variantId === line.variantId ? n + l.quantity : n, 0));
}

type CartState = {
  lines: CartLine[];
  open: boolean;
  add: (line: Omit<CartLine, "key" | "quantity">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (line, qty = 1) =>
        set((s) => {
          const key = findMotif(line.design) ? `${line.variantId}-${line.design}` : line.variantId;
          const remaining = availableStock(s.lines, line);
          if (remaining <= 0) return { open: true };
          qty = Math.min(qty, remaining);
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              open: true,
              lines: s.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(l.quantity + qty, l.maxStock) } : l)),
            };
          }
          return { open: true, lines: [...s.lines, { ...line, key, quantity: Math.min(qty, line.maxStock) }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, quantity: Math.max(0, Math.min(qty, l.quantity + availableStock(s.lines, l))) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "bh-cart", partialize: (s) => ({ lines: s.lines }), version: 4,
      migrate: (saved) => ({ lines: (saved as Pick<CartState, "lines">).lines.flatMap(line => {
        // Les anciens visuels libres ne correspondent à aucun motif du catalogue.
        if (line.custom) return [];
        const c = standardColor(line.colorName);
        return c ? [{ ...line, colorName: c.name, colorHex: c.hex, price: TSHIRT_PRICE }] : [];
      }) }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity * l.price, 0);

type FavState = {
  ids: string[];
  toggle: (id: string) => boolean;
  set: (ids: string[]) => void;
  has: (id: string) => boolean;
};

export const useFavorites = create<FavState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const on = !get().ids.includes(id);
        set({ ids: on ? [...get().ids, id] : get().ids.filter((x) => x !== id) });
        return on;
      },
      set: (ids) => set({ ids }),
      has: (id) => get().ids.includes(id),
    }),
    { name: "bh-favorites" },
  ),
);
