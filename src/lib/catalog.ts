import { standardColor } from "./brand";
import { TSHIRT_PRICE } from "./format";
import "server-only";
import { SEED_COLLECTIONS, SEED_PRODUCTS } from "./seed";
import { getServerSupabase } from "./supabase/server";
import type { Collection, Product } from "./types";

export type CatalogFilters = {
  q?: string;
  collection?: string;
  color?: string;
  size?: string;
  min?: number;
  max?: number;
  sort?: "new" | "price-asc" | "price-desc" | "name";
  inStock?: boolean;
};

const PRODUCT_SELECT = "*, collection:collections(id,slug,name,description), variants:product_variants(id,color_name,color_hex,size,sku,stock)";

function storefront(p: Product) {
  const variants = p.variants.flatMap(v => {
    const color = standardColor(v.color_name);
    return color ? [{ ...v, color_name: color.name, color_hex: color.hex }] : [];
  });
  return { ...p, variants, price: TSHIRT_PRICE, compare_at_price: null };
}

async function loadAll(): Promise<Product[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return SEED_PRODUCTS;
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).eq("is_active", true).order("created_at", { ascending: false });
  if (error) {
    console.error("[catalog]", error.message);
    return [];
  }
  return ((data ?? []) as unknown as Product[]).map(storefront).filter(p => p.variants.length);
}

export async function getCollections(): Promise<Collection[]> {
  const supabase = await getServerSupabase();
  if (!supabase) return SEED_COLLECTIONS;
  const { data } = await supabase.from("collections").select("id,slug,name,description").order("name");
  return (data ?? []) as Collection[];
}

export async function getProducts(filters: CatalogFilters = {}): Promise<Product[]> {
  let list = await loadAll();
  const { q, collection, color, size, min, max, sort = "new", inStock } = filters;
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((p) => [p.name, p.subtitle, p.description, ...p.tags].join(" ").toLowerCase().includes(needle));
  }
  if (collection) list = list.filter((p) => p.collection?.slug === collection);
  if (color) list = list.filter((p) => p.variants.some((v) => v.color_name === color));
  if (size) list = list.filter((p) => p.variants.some((v) => v.size === size && v.stock > 0));
  if (min != null) list = list.filter((p) => p.price >= min);
  if (max != null) list = list.filter((p) => p.price <= max);
  if (inStock) list = list.filter((p) => p.variants.some((v) => v.stock > 0));
  const sorted = [...list];
  if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  else sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return sorted;
}

export async function getFeatured(): Promise<Product[]> {
  const all = await loadAll();
  const featured = all.filter((p) => p.featured);
  return featured.length ? featured : all.slice(0, 4);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return SEED_PRODUCTS.find((p) => p.slug === slug) ?? null;
  const { data } = await supabase.from("products").select(PRODUCT_SELECT).eq("slug", slug).maybeSingle();
  const product = data && storefront(data as unknown as Product);
  return product?.variants.length ? product : null;
}

export async function getRelated(product: Product, n = 4): Promise<Product[]> {
  const all = await loadAll();
  const same = all.filter((p) => p.id !== product.id && p.collection?.slug === product.collection?.slug);
  const rest = all.filter((p) => p.id !== product.id && !same.includes(p));
  return [...same, ...rest].slice(0, n);
}

export async function getAllColors(): Promise<{ name: string; hex: string }[]> {
  const all = await loadAll();
  const map = new Map<string, string>();
  all.forEach((p) => p.variants.forEach((v) => map.set(v.color_name, v.color_hex)));
  return [...map].map(([name, hex]) => ({ name, hex }));
}
