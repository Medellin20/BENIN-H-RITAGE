import "server-only";
import { redirect } from "next/navigation";
import { getSessionUser } from "./supabase/server";

/** Garde serveur : seul un profil role = 'admin' passe. La RLS protège aussi la base. */
export async function requireAdmin() {
  const { supabase, user, profile } = await getSessionUser();
  if (!supabase) return { supabase: null, user: null } as const;
  if (!user) redirect("/connexion?next=/admin");
  if (profile?.role !== "admin") redirect("/compte");
  return { supabase, user } as const;
}
