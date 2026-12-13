// Génère supabase/seed.sql depuis le catalogue de lancement (src/lib/seed.ts).
// Usage : npm run seed:sql
import { writeFileSync } from "node:fs";
import { SEED_COLLECTIONS, SEED_PRODUCTS } from "../src/lib/seed";

const q = (v: unknown) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a: string[]) => `array[${a.map(q).join(",")}]::text[]`;

let sql = "-- Catalogue de lancement BENIN HÉRITAGE (généré par scripts/generate-seed.ts)\n\n";
for (const c of SEED_COLLECTIONS) {
  sql += `insert into public.collections (slug, name, description) values (${q(c.slug)}, ${q(c.name)}, ${q(c.description)}) on conflict (slug) do update set name = excluded.name, description = excluded.description;\n`;
}
sql += "\n";
for (const p of SEED_PRODUCTS) {
  sql += `insert into public.products (slug, name, subtitle, description, story, price, compare_at_price, collection_id, design, tags, featured, created_at)
values (${q(p.slug)}, ${q(p.name)}, ${q(p.subtitle)}, ${q(p.description)}, ${q(p.story)}, ${p.price}, ${p.compare_at_price ?? "null"}, (select id from public.collections where slug = ${q(p.collection?.slug)}), ${q(p.design)}, ${arr(p.tags)}, ${p.featured}, ${q(p.created_at)})
on conflict (slug) do nothing;\n`;
  for (const v of p.variants) {
    sql += `insert into public.product_variants (product_id, color_name, color_hex, size, sku, stock) values ((select id from public.products where slug = ${q(p.slug)}), ${q(v.color_name)}, ${q(v.color_hex)}, ${q(v.size)}, ${q(v.sku)}, ${v.stock}) on conflict (product_id, color_name, size) do nothing;\n`;
  }
  sql += "\n";
}
writeFileSync("supabase/seed.sql", sql);
console.log(`supabase/seed.sql : ${SEED_PRODUCTS.length} produits, ${SEED_PRODUCTS.reduce((n, p) => n + p.variants.length, 0)} variantes`);
