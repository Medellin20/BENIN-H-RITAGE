begin;
grant usage on schema public to service_role;
grant select on public.products, public.product_variants, public.order_events to service_role;
grant select, insert on public.orders, public.order_items to service_role;
-- Nettoyage d'une commande incomplète si l'insertion des articles échoue.
grant delete on public.orders to service_role;
grant usage on sequence public.order_number_seq to service_role;
commit;
