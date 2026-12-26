import { AuthForm } from "@/components/account/AuthForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = { title: "Connexion" };

export default async function Connexion({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="mx-auto min-h-[75vh] max-w-md px-5 pb-20 pt-32 md:pt-40">
      <h1 className="display mb-8 text-4xl">Connexion</h1>
      {isSupabaseConfigured ? (
        <AuthForm next={next ?? "/compte"} />
      ) : (
        <p>Connexion indisponible en mode démo.</p>
      )}
    </div>
  );
}
