"use client";

import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/format";

const number = "0169929322";

export function MomoPayment({ total }: { total: number }) {
  const [feedback, setFeedback] = useState("");

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(number);
      setFeedback("Numéro copié.");
    } catch {
      setFeedback("Sélectionnez le numéro ci-dessus pour le copier.");
    }
  }

  return (
    <section className="mt-6 space-y-6 border border-line p-5 text-left leading-relaxed sm:p-8">
      <div>
        <h2 className="font-semibold">1. Faites un dépôt de {formatPrice(total)}</h2>
        <p className="mt-2 text-sm text-ivoire/75">Copiez ce numéro et collez-le dans votre application MoMo.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <strong className="select-all font-mono text-2xl tracking-wide">{number}</strong>
          <button type="button" className="btn btn-light" onClick={copyNumber}><Copy size={16} /> Copier</button>
        </div>
        <p role="status" className="mt-2 text-sm text-ocre">{feedback}</p>
      </div>
      <div className="border-t border-line pt-5">
        <h2 className="font-semibold">2. Envoyez votre preuve sur WhatsApp</h2>
        <p className="mt-2 text-sm text-ivoire/75">Joignez la capture du dépôt au message. Sous l’image, écrivez votre nom complet et le numéro de commande.</p>
        <a href="https://wa.me/22962626162?s=p" target="_blank" rel="noopener noreferrer" className="btn btn-light mt-4 w-full"><MessageCircle size={17} /> Ouvrir WhatsApp</a>
      </div>
      <p className="text-sm text-ivoire/70">Nous confirmerons votre commande après vérification du dépôt. Si vous avez déjà payé, envoyez seulement la preuve.</p>
    </section>
  );
}
