-- Empress and Co. — Add optional session_hours column to booking_inquiries
-- Stores requested session duration in hours (5–12; null defaults to standard 5-hr package).

alter table public.booking_inquiries
  add column if not exists session_hours integer;

alter table public.booking_inquiries
  drop constraint if exists booking_inquiries_session_hours_range;

alter table public.booking_inquiries
  add constraint booking_inquiries_session_hours_range check (
    session_hours is null
    or session_hours between 5 and 12
  );
