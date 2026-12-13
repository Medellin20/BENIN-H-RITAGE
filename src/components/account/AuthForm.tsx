"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import clsx from "clsx";

type Mode = "login" | "signup" | "reset";

export function AuthForm({ next }: { next: string }) {
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const sb = getBrowserSupabase();
    if (!sb) return;
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setLoading(true);
    setMsg(null);
    const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    if (mode === "login") {
      const { error } = await sb.auth.signInWithPassword({ email: f.email, password: f.password });
      if (error) setMsg({ ok: false, text: error.message === "Invalid login credentials" ? "E-mail ou mot de passe incorrect." : error.message });
      else {
        router.push(next);
        router.refresh();
      }
    } else if (mode === "signup") {
      const { data, error } = await sb.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.full_name }, emailRedirectTo: redirect } });
      if (error) setMsg({ ok: false, text: error.message });
      else if (data.session) {
        router.push(next);
        router.refresh();
      } else setMsg({ ok: true, text: "Compte créé. Confirmez votre adresse via le lien reçu par e-mail." });
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(f.email, { redirectTo: `${window.location.origin}/auth/callback?next=/compte?reset=1` });
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Lien de réinitialisation envoyé par e-mail." });
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 flex gap-6 border-b border-line">
        {(["login", "signup"] as Mode[]).map((m) => (
          <button key={m} onClick={() => setMode(m)} className={clsx("-mb-px border-b-2 pb-3 text-sm uppercase tracking-wider", mode === m ? "border-ocre" : "border-transparent text-ivoire/50")}>
            {m === "login" ? "Connexion" : "Créer un compte"}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        {mode === "signup" && <input name="full_name" required placeholder="Nom complet" className="input" autoComplete="name" />}
        <input name="email" type="email" required placeholder="E-mail" className="input" autoComplete="email" />
        {mode !== "reset" && <input name="password" type="password" required minLength={8} placeholder="Mot de passe (8 caractères min.)" className="input" autoComplete={mode === "login" ? "current-password" : "new-password"} />}
        {msg && <p className={clsx("text-sm", msg.ok ? "text-ocre" : "text-[#e0566f]")}>{msg.text}</p>}
        <button disabled={loading} className="btn btn-light w-full">
          {loading ? "…" : mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Envoyer le lien"}
        </button>
      </form>
      <button onClick={() => setMode(mode === "reset" ? "login" : "reset")} className="mt-4 text-xs text-ivoire/50 underline-offset-4 hover:underline">
        {mode === "reset" ? "← Retour à la connexion" : "Mot de passe oublié ?"}
      </button>
    </div>
  );
}
