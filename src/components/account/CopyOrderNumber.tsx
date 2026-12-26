"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyOrderNumber({ number }: { number: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "manual">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(number);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }

  return (
    <div className="mt-2">
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 border border-line px-3 text-sm hover:border-ocre">
        {result === "copied" ? <Check size={16} className="text-ocre" /> : <Copy size={16} />}
        <span aria-live="polite">{result === "copied" ? "Numéro copié" : "Copier le n° de commande"}</span>
      </button>
      {result === "manual" && <p role="status" className="mt-2 text-sm">Sélectionnez le numéro pour le copier manuellement.</p>}
    </div>
  );
}
