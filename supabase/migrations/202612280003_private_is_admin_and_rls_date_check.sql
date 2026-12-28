-- EMPress and Co. — Move is_admin() to non-exposed private schema & enforce Manila event_date in anon RLS
-- Resolves Supabase Security Advisor lint 0029 (public.is_admin() executable via PostgREST)
-- and guarantees direct anon INSERTs cannot bypass the Asia/Manila event_date floor.

-- ---------------------------------------------------------------------------
-- 1. Non-exposed private schema + admin helper
-- ---------------------------------------------------------------------------
create schema if not exists private;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles as ap
    where ap.id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Recreate public.portfolio_events admin policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "portfolio_events_select_authenticated" on public.portfolio_events;
create policy "portfolio_events_select_authenticated"
  on public.portfolio_events
  for select
  to authenticated
  using (is_published = true or (select private.is_admin()));

drop policy if exists "portfolio_events_insert_admin" on public.portfolio_events;
create policy "portfolio_events_insert_admin"
  on public.portfolio_events
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "portfolio_events_update_admin" on public.portfolio_events;
create policy "portfolio_events_update_admin"
  on public.portfolio_events
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "portfolio_events_delete_admin" on public.portfolio_events;
create policy "portfolio_events_delete_admin"
  on public.portfolio_events
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 3. Recreate public.portfolio_photos admin policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "portfolio_photos_select_authenticated" on public.portfolio_photos;
create policy "portfolio_photos_select_authenticated"
  on public.portfolio_photos
  for select
  to authenticated
  using (
    (select private.is_admin())
    or exists (
      select 1
      from public.portfolio_events as pe
      where pe.id = portfolio_photos.event_id
        and pe.is_published = true
    )
  );

drop policy if exists "portfolio_photos_insert_admin" on public.portfolio_photos;
create policy "portfolio_photos_insert_admin"
  on public.portfolio_photos
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "portfolio_photos_update_admin" on public.portfolio_photos;
create policy "portfolio_photos_update_admin"
  on public.portfolio_photos
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "portfolio_photos_delete_admin" on public.portfolio_photos;
create policy "portfolio_photos_delete_admin"
  on public.portfolio_photos
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 4. Recreate public.booking_inquiries policies (Manila date check + private.is_admin())
-- ---------------------------------------------------------------------------
drop policy if exists "booking_inquiries_insert_public" on public.booking_inquiries;
create policy "booking_inquiries_insert_public"
  on public.booking_inquiries
  for insert
  to anon, authenticated
  with check (
    status = 'new'
    and admin_notes is null
    and event_date >= (now() at time zone 'Asia/Manila')::date
  );

drop policy if exists "booking_inquiries_select_admin" on public.booking_inquiries;
create policy "booking_inquiries_select_admin"
  on public.booking_inquiries
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "booking_inquiries_update_admin" on public.booking_inquiries;
create policy "booking_inquiries_update_admin"
  on public.booking_inquiries
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "booking_inquiries_delete_admin" on public.booking_inquiries;
create policy "booking_inquiries_delete_admin"
  on public.booking_inquiries
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 5. Recreate public.admin_profiles policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "admin_profiles_select_admin" on public.admin_profiles;
create policy "admin_profiles_select_admin"
  on public.admin_profiles
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin_profiles_insert_admin" on public.admin_profiles;
create policy "admin_profiles_insert_admin"
  on public.admin_profiles
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "admin_profiles_update_admin" on public.admin_profiles;
create policy "admin_profiles_update_admin"
  on public.admin_profiles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "admin_profiles_delete_admin" on public.admin_profiles;
create policy "admin_profiles_delete_admin"
  on public.admin_profiles
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 6. Recreate public.client_galleries policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "client_galleries_select_admin" on public.client_galleries;
create policy "client_galleries_select_admin"
  on public.client_galleries
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "client_galleries_insert_admin" on public.client_galleries;
create policy "client_galleries_insert_admin"
  on public.client_galleries
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "client_galleries_update_admin" on public.client_galleries;
create policy "client_galleries_update_admin"
  on public.client_galleries
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "client_galleries_delete_admin" on public.client_galleries;
create policy "client_galleries_delete_admin"
  on public.client_galleries
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 7. Recreate public.organization_frames policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "organization_frames_select_admin" on public.organization_frames;
create policy "organization_frames_select_admin"
  on public.organization_frames
  for select
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "organization_frames_insert_admin" on public.organization_frames;
create policy "organization_frames_insert_admin"
  on public.organization_frames
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "organization_frames_update_admin" on public.organization_frames;
create policy "organization_frames_update_admin"
  on public.organization_frames
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "organization_frames_delete_admin" on public.organization_frames;
create policy "organization_frames_delete_admin"
  on public.organization_frames
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 8. Recreate storage.objects portfolio-media admin policies using private.is_admin()
-- ---------------------------------------------------------------------------
drop policy if exists "portfolio_media_insert_admin" on storage.objects;
create policy "portfolio_media_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and (select private.is_admin()));

drop policy if exists "portfolio_media_update_admin" on storage.objects;
create policy "portfolio_media_update_admin"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media' and (select private.is_admin()))
  with check (bucket_id = 'portfolio-media' and (select private.is_admin()));

drop policy if exists "portfolio_media_delete_admin" on storage.objects;
create policy "portfolio_media_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 9. Drop legacy public.is_admin() once all policy dependencies are migrated
-- ---------------------------------------------------------------------------
drop function if exists public.is_admin();
