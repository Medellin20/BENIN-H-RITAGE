import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { ProductEditor } from "@/components/admin/ProductEditor";

export default async function EditProduit({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { id } = await params;
  const { data: collections } = await supabase.from("collections").select("id, name").order("name");
  if (id === "nouveau") return <ProductEditor collections={collections ?? []} />;
  const { data } = await supabase.from("products").select("*, variants:product_variants(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <ProductEditor collections={collections ?? []} product={data} />;
}
