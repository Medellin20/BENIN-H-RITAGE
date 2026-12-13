"use client";
import { useEffect } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useFavorites } from "@/lib/store";

/** À la connexion : fusionne les favoris locaux avec ceux du compte. */
export function AuthSync() {
  useEffect(() => {
    const sb = getBrowserSupabase();
    if (!sb) return;
    const sync = async (userId: string) => {
      const local = useFavorites.getState().ids;
      const { data } = await sb.from("favorites").select("product_id").eq("user_id", userId);
      const remote = (data ?? []).map((r: { product_id: string }) => r.product_id);
      const uuid = /^[0-9a-f-]{36}$/i;
      const missing = local.filter((id) => uuid.test(id) && !remote.includes(id));
      if (missing.length) await sb.from("favorites").upsert(missing.map((product_id) => ({ user_id: userId, product_id })));
      useFavorites.getState().set([...new Set([...remote, ...local.filter((id) => uuid.test(id))])]);
    };
    sb.auth.getUser().then(({ data }) => data.user && sync(data.user.id));
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) sync(session.user.id);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  return null;
}
