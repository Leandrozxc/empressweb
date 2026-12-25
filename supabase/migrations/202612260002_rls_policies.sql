-- EMPress and Co. — Row Level Security Policies & Storage Policies
-- Strict least-privilege access across every public table and storage bucket.

-- ---------------------------------------------------------------------------
-- Admin helper function
-- SECURITY DEFINER is strictly required here so RLS policies on other tables
-- can check membership in public.admin_profiles without recursive RLS loops.
-- search_path is locked to '' and execute is revoked from public & anon.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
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

revoke execute on function public.is_admin() from public;
revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Explicit role grants (RLS enforces row-level rules below)
-- ---------------------------------------------------------------------------
revoke all on table
  public.portfolio_events,
  public.portfolio_photos,
  public.booking_inquiries,
  public.admin_profiles,
  public.client_galleries,
  public.organization_frames
from public, anon, authenticated;

grant select on table public.portfolio_events, public.portfolio_photos to anon;
grant insert on table public.booking_inquiries to anon;

grant select, insert, update, delete on table
  public.portfolio_events,
  public.portfolio_photos,
  public.booking_inquiries,
  public.admin_profiles,
  public.client_galleries,
  public.organization_frames
to authenticated;

grant all on table
  public.portfolio_events,
  public.portfolio_photos,
  public.booking_inquiries,
  public.admin_profiles,
  public.client_galleries,
  public.organization_frames
to service_role;

-- ---------------------------------------------------------------------------
-- Enable RLS on EVERY table
-- ---------------------------------------------------------------------------
alter table public.portfolio_events enable row level security;
alter table public.portfolio_photos enable row level security;
alter table public.booking_inquiries enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.client_galleries enable row level security;
alter table public.organization_frames enable row level security;

-- ---------------------------------------------------------------------------
-- portfolio_events: public SELECT where published; admins full access
-- Separate role-scoped policies keep a single permissive SELECT per role.
-- ---------------------------------------------------------------------------
create policy "portfolio_events_select_anon_published"
  on public.portfolio_events
  for select
  to anon
  using (is_published = true);

create policy "portfolio_events_select_authenticated"
  on public.portfolio_events
  for select
  to authenticated
  using (is_published = true or (select public.is_admin()));

create policy "portfolio_events_insert_admin"
  on public.portfolio_events
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "portfolio_events_update_admin"
  on public.portfolio_events
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "portfolio_events_delete_admin"
  on public.portfolio_events
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- portfolio_photos: public SELECT when parent event is published; admins full access
-- ---------------------------------------------------------------------------
create policy "portfolio_photos_select_anon_published"
  on public.portfolio_photos
  for select
  to anon
  using (
    exists (
      select 1
      from public.portfolio_events as pe
      where pe.id = portfolio_photos.event_id
        and pe.is_published = true
    )
  );

create policy "portfolio_photos_select_authenticated"
  on public.portfolio_photos
  for select
  to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.portfolio_events as pe
      where pe.id = portfolio_photos.event_id
        and pe.is_published = true
    )
  );

create policy "portfolio_photos_insert_admin"
  on public.portfolio_photos
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "portfolio_photos_update_admin"
  on public.portfolio_photos
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "portfolio_photos_delete_admin"
  on public.portfolio_photos
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- booking_inquiries: public INSERT only (forced status='new', admin_notes=null);
-- SELECT / UPDATE / DELETE strictly admin-only.
-- ---------------------------------------------------------------------------
create policy "booking_inquiries_insert_public"
  on public.booking_inquiries
  for insert
  to anon, authenticated
  with check (status = 'new' and admin_notes is null);

create policy "booking_inquiries_select_admin"
  on public.booking_inquiries
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "booking_inquiries_update_admin"
  on public.booking_inquiries
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "booking_inquiries_delete_admin"
  on public.booking_inquiries
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- admin_profiles: admin-only access in v1
-- ---------------------------------------------------------------------------
create policy "admin_profiles_select_admin"
  on public.admin_profiles
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "admin_profiles_insert_admin"
  on public.admin_profiles
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "admin_profiles_update_admin"
  on public.admin_profiles
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admin_profiles_delete_admin"
  on public.admin_profiles
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- client_galleries: locked down to admins only in v1
-- ---------------------------------------------------------------------------
create policy "client_galleries_select_admin"
  on public.client_galleries
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "client_galleries_insert_admin"
  on public.client_galleries
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "client_galleries_update_admin"
  on public.client_galleries
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "client_galleries_delete_admin"
  on public.client_galleries
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- organization_frames: locked down to admins only in v1
-- ---------------------------------------------------------------------------
create policy "organization_frames_select_admin"
  on public.organization_frames
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "organization_frames_insert_admin"
  on public.organization_frames
  for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "organization_frames_update_admin"
  on public.organization_frames
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "organization_frames_delete_admin"
  on public.organization_frames
  for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage policies for portfolio-media bucket
-- Public read for portfolio images; admin-only INSERT / UPDATE / DELETE
-- (Note: Storage upsert requires INSERT + SELECT + UPDATE.)
-- ---------------------------------------------------------------------------
create policy "portfolio_media_read_anon"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'portfolio-media');

create policy "portfolio_media_read_authenticated"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'portfolio-media');

create policy "portfolio_media_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and (select public.is_admin()));

create policy "portfolio_media_update_admin"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media' and (select public.is_admin()))
  with check (bucket_id = 'portfolio-media' and (select public.is_admin()));

create policy "portfolio_media_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and (select public.is_admin()));
