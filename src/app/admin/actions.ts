"use server";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { TSHIRT_PRICE } from "@/lib/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { SIZES, standardColor } from "@/lib/brand";
import type { OrderStatus } from "@/lib/types";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type VariantInput = { id?: string; color_name: string; color_hex: string; size: string; stock: number; sku?: string | null };

export async function saveProduct(input: {
  id?: string;
  name: string;
  slug?: string;
  subtitle?: string;
  description?: string;
  story?: string;
  price: number;
  compare_at_price?: number | null;
  collection_id?: string | null;
  design: string;
  images: string[];
  model_url?: string | null;
  tags: string[];
  featured: boolean;
  is_active: boolean;
  variants: VariantInput[];
}) {
  const { supabase } = await requireAdmin();
  if (!supabase) return { error: "Supabase non configuré" };
  if (!input.name || !Number.isFinite(input.price) || input.price < 0) return { error: "Nom et prix requis." };

  const row = {
    name: input.name.trim(),
    slug: slugify(input.slug || input.name),
    subtitle: input.subtitle || null,
    description: input.description || null,
    story: input.story || null,
    price: TSHIRT_PRICE,
    compare_at_price: null,
    collection_id: input.collection_id || null,
    design: input.design,
    images: input.images.filter(Boolean),
    model_url: input.model_url || null,
    tags: input.tags,
    featured: input.featured,
    is_active: input.is_active,
    updated_at: new Date().toISOString(),
  };

  let id = input.id;
  if (id) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return { error: error.message };
    id = data.id;
  }

  const clean = input.variants.filter((v) => standardColor(v.color_name) && (SIZES as readonly string[]).includes(v.size));
  const { data: existing } = await supabase.from("product_variants").select("id, color_name, size").eq("product_id", id);
  const keep = new Set(clean.map((v) => `${v.color_name}|${v.size}`));
  const toDelete = (existing ?? []).filter((e) => standardColor(e.color_name) && !keep.has(`${e.color_name}|${e.size}`)).map((e) => e.id);
  if (toDelete.length) await supabase.from("product_variants").delete().in("id", toDelete);
  if (clean.length) {
    const { error } = await supabase.from("product_variants").upsert(
      clean.map((v) => ({
        product_id: id,
        color_name: v.color_name,
        color_hex: v.color_hex,
        size: v.size,
        stock: Math.max(0, Math.round(v.stock || 0)),
        sku: v.sku || `BH-${row.slug.slice(0, 4).toUpperCase()}-${slugify(v.color_name).slice(0, 3).toUpperCase()}-${v.size}`,
      })),
      { onConflict: "product_id,color_name,size" },
    );
    if (error) return { error: error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, id };
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireAdmin();
  if (!supabase) return;
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

export async function toggleActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  if (!supabase) return;
  await supabase.from("products").update({ is_active: active }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function updateStock(formData: FormData) {
  const { supabase } = await requireAdmin();
  if (!supabase) return;
  const updates = [...formData.entries()].filter(([k]) => k.startsWith("stock:"));
  await Promise.all(
    updates.map(([k, v]) => supabase.from("product_variants").update({ stock: Math.max(0, parseInt(String(v), 10) || 0) }).eq("id", k.slice(6))),
  );
  revalidatePath("/admin/stocks");
  revalidatePath("/", "layout");
}

export async function updateOrder(formData: FormData) {
  const { supabase } = await requireAdmin();
  if (!supabase) return;
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  const tracking = String(formData.get("tracking_number") ?? "").trim() || null;
  const { error } = await supabase.from("orders").update({ status, tracking_number: tracking }).eq("id", id);
  if (error) throw error;
  if (["paid", "preparing", "shipped", "delivered"].includes(status)) {
    const admin = getAdminSupabase();
    if (!admin) throw new Error("Configuration serveur manquante.");
    const result = await admin.rpc("apply_order_stock", { p_order_id: id });
    if (result.error) throw result.error;
  }
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin/commandes");
}
