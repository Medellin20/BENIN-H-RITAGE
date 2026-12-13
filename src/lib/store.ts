"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  key: string; // variantId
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
          const existing = s.lines.find((l) => l.key === line.variantId);
          if (existing) {
            return {
              open: true,
              lines: s.lines.map((l) => (l.key === line.variantId ? { ...l, quantity: Math.min(l.quantity + qty, l.maxStock) } : l)),
            };
          }
          return { open: true, lines: [...s.lines, { ...line, key: line.variantId, quantity: Math.min(qty, line.maxStock) }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, quantity: Math.max(0, Math.min(qty, l.maxStock)) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "bh-cart", partialize: (s) => ({ lines: s.lines }) },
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
