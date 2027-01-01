-- Empress and Co. — Revoke direct anon PostgREST INSERT bypass on public.booking_inquiries
-- All public inquiries must flow through the rate-limited submit-booking-inquiry Edge Function.

revoke insert on table public.booking_inquiries from anon;

drop policy if exists "booking_inquiries_insert_public" on public.booking_inquiries;

create policy "booking_inquiries_insert_admin"
  on public.booking_inquiries
  for insert
  to authenticated
  with check ((select private.is_admin()));
