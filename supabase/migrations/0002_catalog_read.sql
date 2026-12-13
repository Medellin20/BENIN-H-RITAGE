-- Lecture du catalogue via l'API Supabase. Les politiques RLS de 0001 restent actives.
begin;
grant select on table public.products, public.collections, public.product_variants
  to anon, authenticated;
commit;
