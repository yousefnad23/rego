
revoke execute on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
grant execute on function public.has_role(uuid, public.app_role) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop policy if exists "shop public read" on storage.objects;
create policy "shop public read images" on storage.objects for select using (bucket_id='shop');
