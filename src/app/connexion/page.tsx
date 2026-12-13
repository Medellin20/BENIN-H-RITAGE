import { AuthForm } from "@/components/account/AuthForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto grid min-h-[85vh] max-w-[1400px] items-center gap-16 px-5 pb-20 pt-32 md:grid-cols-2 md:px-10">
      <div className="hidden md:block">
        <p className="eyebrow text-ocre">Espace client</p>
        <h1 className="display mt-4 text-7xl">Rejoignez le cercle.</h1>
        <p className="mt-6 max-w-md text-ivoire/60">Suivi de commandes en temps réel, favoris synchronisés, accès anticipé aux drops.</p>
        <div className="dot-grid mt-12 h-40 text-ivoire/20" />
      </div>
      {isSupabaseConfigured ? (
        <AuthForm next={next ?? "/compte"} />
      ) : (
        <div className="border border-ocre/40 bg-ocre/10 p-8 text-sm leading-relaxed">
          <p className="display text-2xl">Comptes clients</p>
          <p className="mt-3">Les comptes s&apos;activent dès que les clés Supabase sont renseignées dans <code className="font-mono">.env.local</code> (voir README).</p>
        </div>
      )}
    </div>
  );
}
