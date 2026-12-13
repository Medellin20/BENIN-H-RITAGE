-- ════════════════════════════════════════════════════════════════
-- BENIN HÉRITAGE · Schéma e-commerce (Supabase / Postgres)
-- ════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ─── Types ─────────────────────────────────────────────────────
do $$ begin
  create type order_status as enum ('pending','paid','preparing','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

-- ─── Profils clients ───────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  default_address jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ─── Catalogue ─────────────────────────────────────────────────
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subtitle text,
  description text,
  story text,
  price integer not null check (price >= 0),          -- unité de la devise (XOF : sans décimales)
  compare_at_price integer,
  category text not null default 'tshirt',
  collection_id uuid references public.collections(id) on delete set null,
  design text not null default 'logo',                -- motif imprimé (rendu procédural)
  images text[] not null default '{}',                -- photos (Supabase Storage)
  model_url text,                                     -- modèle 3D .glb optionnel
  tags text[] not null default '{}',
  featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_active_idx on public.products(is_active, created_at desc);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text not null,
  color_hex text not null,
  size text not null check (size in ('XS','S','M','L','XL','XXL')),
  sku text unique,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, color_name, size)
);
create index if not exists variants_product_idx on public.product_variants(product_id);

-- ─── Favoris ───────────────────────────────────────────────────
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ─── Commandes ─────────────────────────────────────────────────
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default ('BH-' || to_char(now(),'YYYY') || '-' || nextval('public.order_number_seq')),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  status order_status not null default 'pending',
  subtotal integer not null,
  shipping integer not null default 0,
  total integer not null,
  currency text not null default 'XOF',
  shipping_address jsonb,
  stripe_session_id text unique,
  tracking_number text,
  stock_applied boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  name text not null,
  color text not null,
  size text not null,
  unit_price integer not null,
  quantity integer not null check (quantity > 0)
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status order_status not null,
  note text,
  created_at timestamptz not null default now()
);

-- Journalise chaque changement de statut (timeline de suivi)
create or replace function public.log_order_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT') or (new.status is distinct from old.status) then
    insert into public.order_events(order_id, status) values (new.id, new.status);
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists orders_status_log on public.orders;
create trigger orders_status_log
  before update on public.orders for each row execute function public.log_order_status();

create or replace function public.log_order_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.order_events(order_id, status) values (new.id, new.status);
  return new;
end $$;

drop trigger if exists orders_created_log on public.orders;
create trigger orders_created_log
  after insert on public.orders for each row execute function public.log_order_created();

-- Décrémente le stock une seule fois quand la commande est payée
create or replace function public.apply_order_stock(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare it record;
begin
  if exists (select 1 from public.orders where id = p_order_id and stock_applied) then
    return;
  end if;
  for it in select variant_id, quantity from public.order_items where order_id = p_order_id loop
    update public.product_variants
       set stock = greatest(stock - it.quantity, 0)
     where id = it.variant_id;
  end loop;
  update public.orders set stock_applied = true where id = p_order_id;
end $$;
revoke all on function public.apply_order_stock(uuid) from public, anon, authenticated;
grant execute on function public.apply_order_stock(uuid) to service_role;

-- ─── Row Level Security ────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.favorites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

-- profils
create policy "profil: lecture perso" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profil: maj perso" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "profil: admin" on public.profiles for all using (public.is_admin());

-- catalogue : lecture publique, écriture admin
create policy "collections: lecture" on public.collections for select using (true);
create policy "collections: admin" on public.collections for all using (public.is_admin()) with check (public.is_admin());
create policy "produits: lecture" on public.products for select using (is_active or public.is_admin());
create policy "produits: admin" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "variantes: lecture" on public.product_variants for select using (true);
create policy "variantes: admin" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

-- favoris
create policy "favoris: perso" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- commandes : le client lit les siennes ; création via la clé serveur uniquement
create policy "commandes: lecture perso" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "commandes: admin" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "lignes: lecture perso" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "événements: lecture perso" on public.order_events for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- ─── Storage : images produits ────────────────────────────────
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;

create policy "images: lecture" on storage.objects for select using (bucket_id = 'products');
create policy "images: admin" on storage.objects for all
  using (bucket_id = 'products' and public.is_admin())
  with check (bucket_id = 'products' and public.is_admin());

-- ─── Vue ventes (dashboard) ────────────────────────────────────
create or replace view public.sales_daily with (security_invoker = true) as
  select date_trunc('day', created_at)::date as day,
         count(*) as orders,
         sum(total) as revenue
    from public.orders
   where status not in ('pending','cancelled')
   group by 1 order by 1;

-- ─── Newsletter ────────────────────────────────────────────────
create table if not exists public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
create policy "newsletter: admin" on public.newsletter_subscribers for select using (public.is_admin());
