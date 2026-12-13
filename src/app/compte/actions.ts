"use server";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const sb = await getServerSupabase();
  if (!sb) return;
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/connexion");
  await sb
    .from("profiles")
    .update({ full_name: String(formData.get("full_name") ?? "").slice(0, 120), phone: String(formData.get("phone") ?? "").slice(0, 40) })
    .eq("id", data.user.id);
  const pw = String(formData.get("password") ?? "");
  if (pw.length >= 8) await sb.auth.updateUser({ password: pw });
  redirect("/compte?saved=1");
}

export async function signOut() {
  const sb = await getServerSupabase();
  await sb?.auth.signOut();
  redirect("/");
}
