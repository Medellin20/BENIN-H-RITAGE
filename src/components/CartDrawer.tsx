"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { availableStock, cartSubtotal, useCart } from "@/lib/store";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";
import { TShirtArt } from "./TShirtArt";
import { useEffect } from "react";

export function CartDrawer() {
  const { lines, open, setOpen, setQty, remove } = useCart();
  const subtotal = cartSubtotal(lines);
  const left = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[70] bg-noir/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-label="Panier"
            className="fixed right-0 top-0 z-[80] flex h-dvh w-full max-w-md flex-col bg-ivoire text-noir"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-noir/10 px-6 py-5">
              <h2 className="display text-xl">Panier</h2>
              <button aria-label="Fermer le panier" onClick={() => setOpen(false)}>
                <X size={22} />
              </button>
            </div>
            <div className="border-b border-noir/10 px-6 py-3 text-xs">
              {left > 0 ? (
                <>Plus que <strong>{formatPrice(left)}</strong> pour la livraison offerte.</>
              ) : (
                <>Livraison offerte sur cette commande.</>
              )}
              <div className="mt-2 h-[3px] bg-noir/10">
                <div className="h-full bg-bordeaux transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
                  <span className="h-4 w-4 rounded-full bg-noir" />
                  <p className="text-sm opacity-70">Votre panier est vide.</p>
                  <Link href="/boutique" onClick={() => setOpen(false)} className="btn btn-dark">
                    Découvrir la boutique
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-noir/10">
                  {lines.map((l) => (
                    <li key={l.key} className="flex gap-4 py-4">
                      <Link href={l.custom ? "/design" : `/produit/${l.slug}`} onClick={() => setOpen(false)} className="h-24 w-20 shrink-0 bg-[#e9e3d7] p-1">
                        <TShirtArt personalized={!!l.custom} view={l.custom ? "back" : "front"} color={l.colorHex} design={l.design} id={`cart-${l.key}`} />
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-2">
                          <p className="font-medium">{l.name}</p>
                          <button className="opacity-50 hover:opacity-100" aria-label="Retirer" onClick={() => remove(l.key)}>
                            <X size={16} />
                          </button>
                        </div>
                        <p className="eyebrow mt-1 opacity-60">
                          {l.colorName} · {l.size}
                        </p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center border border-noir/20">
                            <button className="p-2" aria-label="Diminuer" onClick={() => setQty(l.key, l.quantity - 1)}>
                              <Minus size={12} />
                            </button>
                            <span className="w-6 text-center text-sm">{l.quantity}</span>
                            <button className="p-2 disabled:opacity-30" aria-label="Augmenter" disabled={!availableStock(lines, l)} onClick={() => setQty(l.key, l.quantity + 1)}>
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-medium">{formatPrice(l.price * l.quantity)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {lines.length > 0 && (
              <div className="border-t border-noir/10 px-6 py-5">
                <div className="mb-4 flex justify-between text-sm">
                  <span>Sous-total</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <Link href="/commande" onClick={() => setOpen(false)} className="btn btn-dark w-full">
                  Passer commande
                </Link>
                <p className="mt-3 text-center text-[0.7rem] opacity-60">Dépôt MoMo · Taxes incluses</p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
