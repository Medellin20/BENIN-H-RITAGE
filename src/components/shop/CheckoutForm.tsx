"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { findMotif } from "@/lib/motifs";
import { cartSubtotal, useCart } from "@/lib/store";
import { formatPrice, shippingFor } from "@/lib/format";
import { useHydrated } from "../useHydrated";
import { TShirtArt } from "../TShirtArt";

export function CheckoutForm({ defaults, demo }: { defaults: { email: string; full_name: string; phone: string }; demo: boolean }) {
  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subtotal = cartSubtotal(lines);
  const shipping = shippingFor(subtotal);

  if (!hydrated) return null;
  if (!lines.length)
    return (
      <div className="py-24 text-center">
        <p className="display text-3xl">Votre panier est vide.</p>
        <Link href="/boutique" className="btn btn-light mt-8">Découvrir la boutique</Link>
      </div>
    );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: lines.map((l) => ({ variantId: l.variantId, custom: l.custom, motif: findMotif(l.design)?.id, quantity: l.quantity })), customer: f }),
    });
    const data = await res.json();
    if (data.url) {
      clear();
      router.replace(data.url);
      return;
    }
    if (data.demo) {
      clear();
      router.push(`/commande/succes?demo=${data.orderNumber}`);
      return;
    }
    setError(data.error ?? "Une erreur est survenue.");
    } catch {
      setError("Envoi impossible. Vérifiez votre connexion et réessayez.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="mt-12 grid gap-12 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        {demo && (
          <p className="border border-ocre/40 bg-ocre/10 px-4 py-3 text-sm">
            Mode démo — commande simulée. Ne faites aucun dépôt.
          </p>
        )}
        <fieldset className="space-y-4">
          <legend className="eyebrow mb-4 text-noir/50">Contact</legend>
          <input name="email" type="email" required defaultValue={defaults.email} placeholder="E-mail" className="input" autoComplete="email" />
          <input name="phone" type="tel" required defaultValue={defaults.phone} placeholder="Téléphone (ex. +229 01 00 00 00 00)" className="input" autoComplete="tel" />
        </fieldset>
        <fieldset className="space-y-4">
          <legend className="eyebrow mb-4 text-noir/50">Livraison</legend>
          <input name="full_name" required defaultValue={defaults.full_name} placeholder="Nom complet" className="input" autoComplete="name" />
          <input name="line1" required placeholder="Adresse (quartier, rue, repère)" className="input" autoComplete="street-address" />
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="city" required placeholder="Ville" className="input" autoComplete="address-level2" />
            <select name="country" className="input bg-white" defaultValue="Bénin" autoComplete="country-name">
              {["Bénin", "Togo", "Côte d'Ivoire", "Sénégal", "Burkina Faso", "Niger", "Nigeria", "France", "Belgique", "Canada", "Autre"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </fieldset>
        {error && <p className="text-sm text-[#e0566f]">{error}</p>}
        <button disabled={loading} className="btn btn-light w-full whitespace-normal px-2 py-5 sm:px-6">
          <Lock size={16} /> {loading ? "Enregistrement…" : `Commander · ${formatPrice(subtotal + shipping)}`}
        </button>
        <p className="text-center text-xs text-noir/50">Dépôt MoMo uniquement. Le numéro à copier s’affichera après la commande.</p>
      </div>

      <aside className="lg:col-span-5">
        <div className="border border-line p-6 lg:sticky lg:top-28">
          <p className="eyebrow mb-4 text-noir/50">Récapitulatif</p>
          <ul className="divide-y divide-line">
            {lines.map((l) => (
              <li key={l.key} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-4">
                <div className="row-span-2 h-20 w-16 bg-ink-2 p-1">
                  <TShirtArt personalized={!!l.custom} view={l.custom ? "back" : "front"} color={l.colorHex} design={l.design} id={`co-${l.key}`} />
                </div>
                <div className="text-sm [overflow-wrap:anywhere]">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-xs text-noir/50">{l.colorName} · {l.size} · ×{l.quantity}</p>
                </div>
                <span className="text-sm">{formatPrice(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-noir/60">Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-noir/60">Livraison</dt><dd>{shipping ? formatPrice(shipping) : "Offerte"}</dd></div>
            <div className="flex justify-between pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
          </dl>
        </div>
      </aside>
    </form>
  );
}
