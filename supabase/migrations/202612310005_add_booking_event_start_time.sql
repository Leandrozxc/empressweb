-- Empress and Co. — Add optional event_start_time column to booking_inquiries
-- Stores preferred 5-hour session start time in HH:MM (24-hour Asia/Manila time).

alter table public.booking_inquiries
  add column if not exists event_start_time text;

alter table public.booking_inquiries
  drop constraint if exists booking_inquiries_event_start_time_format;

alter table public.booking_inquiries
  add constraint booking_inquiries_event_start_time_format check (
    event_start_time is null
    or event_start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  );
