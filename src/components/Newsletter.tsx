"use client";
import { useState } from "react";

export function Newsletter() {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("loading");
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
    setState(res.ok ? "ok" : "error");
  }
  if (state === "ok") return <p className="mt-8 text-sm text-ocre">Bienvenue dans le cercle. À très vite.</p>;
  return (
    <form onSubmit={onSubmit} className="mt-8 flex max-w-md border-b border-ivoire/30 focus-within:border-ocre">
      <input name="email" type="email" required placeholder="Votre e-mail" aria-label="E-mail" className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-ivoire/40" />
      <button disabled={state === "loading"} className="eyebrow px-2 hover:text-ocre">
        {state === "loading" ? "…" : "S'inscrire →"}
      </button>
      {state === "error" && <span className="sr-only">Erreur</span>}
    </form>
  );
}
