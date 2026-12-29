export const dynamic = "force-dynamic";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate, formatPrice } from "@/lib/format";
import { STATUS_LABEL, type Order } from "@/lib/types";
import { updateProfile, signOut } from "./actions";

export const metadata = { title: "Mon compte" };

export default async function Compte({ searchParams }: { searchParams: Promise<{ saved?: string; reset?: string }> }) {
  if (!isSupabaseConfigured) redirect("/connexion");
  const { supabase, user, profile } = await getSessionUser();
  if (!user || !supabase) redirect("/connexion?next=/compte");
  const sp = await searchParams;
  const { data: orders } = await supabase.from("orders").select("id, order_number, status, total, currency, created_at").order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-[1300px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-10">
        <div>
          <p className="eyebrow text-ocre">Espace client</p>
          <h1 className="display mt-3 text-[clamp(1.75rem,8vw,3rem)] [overflow-wrap:anywhere] md:text-6xl xl:text-7xl">Bonjour{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {profile?.role === "admin" && <Link href="/admin" className="btn btn-outline">Dashboard admin</Link>}
          <form action={signOut}><button className="btn btn-outline">Déconnexion</button></form>
        </div>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <section className="lg:col-span-8">
          <h2 className="display mb-6 text-2xl">Mes commandes</h2>
          {!orders?.length ? (
            <p className="text-sm text-noir/60">Aucune commande pour le moment. <Link href="/boutique" className="text-ocre underline">Découvrir la boutique</Link></p>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {(orders as Order[]).map((o) => (
                <li key={o.id}>
                  <Link href={`/compte/commandes/${o.id}`} className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-noir/[0.03]">
                    <span className="font-mono text-sm">{o.order_number}</span>
                    <span className="text-sm text-noir/60">{formatDate(o.created_at)}</span>
                    <span className="eyebrow">{STATUS_LABEL[o.status]}</span>
                    <span className="text-sm">{formatPrice(o.total, o.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="lg:col-span-4">
          <h2 className="display mb-6 text-2xl">Profil</h2>
          {sp.saved && <p className="mb-4 text-sm text-ocre">Profil enregistré.</p>}
          {sp.reset && <p className="mb-4 text-sm text-ocre">Choisissez un nouveau mot de passe ci-dessous.</p>}
          <form action={updateProfile} className="space-y-4">
            <input disabled value={user.email ?? ""} className="input opacity-60" />
            <input name="full_name" defaultValue={profile?.full_name ?? ""} placeholder="Nom complet" className="input" />
            <input name="phone" defaultValue={profile?.phone ?? ""} placeholder="Téléphone" className="input" />
            <input name="password" type="password" minLength={8} placeholder="Nouveau mot de passe (optionnel)" className="input" />
            <button className="btn btn-light w-full">Enregistrer</button>
          </form>
        </section>
      </div>
    </div>
  );
}
