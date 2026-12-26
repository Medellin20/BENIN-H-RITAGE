-- Les politiques RLS de 0001 limitent chaque client à ses propres données.
begin;
grant usage on schema public to authenticated;
grant execute on function public.is_admin() to authenticated;
grant select on public.profiles, public.orders, public.order_items, public.order_events to authenticated;
grant update (status, tracking_number) on public.orders to authenticated;
commit;
