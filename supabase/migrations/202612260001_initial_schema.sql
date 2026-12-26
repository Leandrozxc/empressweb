-- EMPress and Co. — Initial Database Schema (v1 + future-ready tables)
-- Strict security: zero fabricated seed events, clients, or testimonials.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Shared trigger function: automatically maintain updated_at
-- ---------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Active v1 tables
-- ---------------------------------------------------------------------------

create table if not exists public.portfolio_events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  description text,
  event_date date,
  location text,
  cover_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint portfolio_events_slug_nonempty check (char_length(btrim(slug)) between 1 and 160),
  constraint portfolio_events_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint portfolio_events_title_nonempty check (char_length(btrim(title)) between 1 and 200),
  constraint portfolio_events_category_check check (
    category in (
      'Birthdays',
      'University Events',
      'Corporate Events',
      'Weddings & Celebrations',
      'Private Events'
    )
  ),
  constraint portfolio_events_description_length check (
    description is null or char_length(description) <= 2000
  ),
  constraint portfolio_events_location_length check (
    location is null or char_length(location) <= 200
  )
);

create trigger set_portfolio_events_updated_at
  before update on public.portfolio_events
  for each row
  execute function public.handle_updated_at();

create table if not exists public.portfolio_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.portfolio_events (id) on delete cascade,
  url text not null,
  alt_text text not null,
  aspect_ratio text,
  width integer,
  height integer,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint portfolio_photos_url_nonempty check (char_length(btrim(url)) between 1 and 2048),
  constraint portfolio_photos_alt_text_nonempty check (char_length(btrim(alt_text)) between 1 and 500),
  constraint portfolio_photos_aspect_ratio_check check (
    aspect_ratio is null or aspect_ratio in ('portrait', 'landscape', 'square')
  ),
  constraint portfolio_photos_width_positive check (width is null or width > 0),
  constraint portfolio_photos_height_positive check (height is null or height > 0)
);

create table if not exists public.booking_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default (
    'EMP-' || upper(to_char(now() at time zone 'UTC', 'YYMMDD')) || '-' ||
    upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  ),
  client_name text not null,
  contact_info text not null,
  event_name text not null,
  event_type text not null,
  event_date date not null,
  event_location text not null,
  expected_guests integer not null,
  preferred_service text not null,
  additional_requirements text,
  status text not null default 'new',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint booking_inquiries_reference_code_format check (
    reference_code ~ '^EMP-[A-Z0-9-]{4,24}$'
  ),
  constraint booking_inquiries_client_name_check check (
    char_length(btrim(client_name)) between 2 and 120
  ),
  constraint booking_inquiries_contact_info_check check (
    char_length(btrim(contact_info)) between 3 and 200
  ),
  constraint booking_inquiries_event_name_check check (
    char_length(btrim(event_name)) between 2 and 160
  ),
  constraint booking_inquiries_event_type_check check (
    event_type in (
      'Birthdays',
      'University Events',
      'Corporate Events',
      'Weddings & Celebrations',
      'Private Events',
      'Other'
    )
  ),
  constraint booking_inquiries_event_location_check check (
    char_length(btrim(event_location)) between 2 and 240
  ),
  constraint booking_inquiries_expected_guests_check check (
    expected_guests between 1 and 5000
  ),
  constraint booking_inquiries_preferred_service_check check (
    char_length(btrim(preferred_service)) between 2 and 160
  ),
  constraint booking_inquiries_additional_requirements_length check (
    additional_requirements is null or char_length(additional_requirements) <= 2000
  ),
  constraint booking_inquiries_status_check check (
    status in ('new', 'reviewing', 'confirmed', 'declined', 'archived')
  ),
  constraint booking_inquiries_admin_notes_length check (
    admin_notes is null or char_length(admin_notes) <= 4000
  )
);

create trigger set_booking_inquiries_updated_at
  before update on public.booking_inquiries
  for each row
  execute function public.handle_updated_at();

-- ---------------------------------------------------------------------------
-- Future-ready tables (schema only in v1; locked down by RLS)
-- ---------------------------------------------------------------------------

create table if not exists public.admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_profiles_email_nonempty check (char_length(btrim(email)) between 3 and 254),
  constraint admin_profiles_full_name_nonempty check (char_length(btrim(full_name)) between 1 and 160),
  constraint admin_profiles_role_check check (role in ('owner', 'manager', 'staff'))
);

create trigger set_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row
  execute function public.handle_updated_at();

create table if not exists public.client_galleries (
  id uuid primary key default gen_random_uuid(),
  portfolio_event_id uuid references public.portfolio_events (id) on delete set null,
  slug text not null unique,
  title text not null,
  event_date date,
  password_hash text,
  is_protected boolean not null default false,
  expires_at timestamptz,
  download_enabled boolean not null default false,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint client_galleries_slug_nonempty check (char_length(btrim(slug)) between 1 and 160),
  constraint client_galleries_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint client_galleries_title_nonempty check (char_length(btrim(title)) between 1 and 200)
);

create trigger set_client_galleries_updated_at
  before update on public.client_galleries
  for each row
  execute function public.handle_updated_at();

create table if not exists public.organization_frames (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null,
  frame_title text not null,
  print_format text not null,
  asset_path text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  constraint organization_frames_org_name_nonempty check (
    char_length(btrim(organization_name)) between 1 and 200
  ),
  constraint organization_frames_title_nonempty check (
    char_length(btrim(frame_title)) between 1 and 200
  ),
  constraint organization_frames_print_format_check check (
    print_format in ('1x4', '2x6', 'custom')
  ),
  constraint organization_frames_asset_path_nonempty check (
    char_length(btrim(asset_path)) between 1 and 1024
  )
);

-- ---------------------------------------------------------------------------
-- Indexes for foreign keys and query filters
-- ---------------------------------------------------------------------------

create index if not exists idx_portfolio_events_published_featured_order
  on public.portfolio_events (is_published, is_featured, display_order asc, event_date desc nulls last, created_at desc);

create index if not exists idx_portfolio_events_category
  on public.portfolio_events (category);

create index if not exists idx_portfolio_photos_event_order
  on public.portfolio_photos (event_id, display_order asc, created_at asc);

create index if not exists idx_booking_inquiries_status_created_at
  on public.booking_inquiries (status, created_at desc);

create index if not exists idx_client_galleries_portfolio_event_id
  on public.client_galleries (portfolio_event_id);

-- ---------------------------------------------------------------------------
-- Storage bucket for published portfolio photography
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;
