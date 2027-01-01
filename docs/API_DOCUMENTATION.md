# Empress and Co. — Backend & API Documentation

## 1. Provisioning Status
- **Project Name:** `empress-web`
- **Project Ref:** `vbsrbddfurjxjbgaanrv`
- **Organization:** `Leandrozxc's Org` (`wykwjphcyosyoxfauwpb`)
- **Region:** `ap-southeast-1` (Singapore)
- **Status:** `ACTIVE_HEALTHY`
- **API URL:** `https://vbsrbddfurjxjbgaanrv.supabase.co`
- **Migrations Applied:**
  - `202612260001_initial_schema.sql`
  - `202612260002_rls_policies.sql`
  - `202612280003_private_is_admin_and_rls_date_check.sql` *(applied & verified; `get_advisors(type="security")` reports `0` lints)*
  - `202612280004_update_organization_frames_print_format.sql` *(applied & verified; updates `print_format` CHECK to `1x4|2x8|4x6|custom`)*
  - `202612310005_add_booking_event_start_time.sql` *(applied & verified; adds nullable `event_start_time text` with `HH:MM` CHECK)*
  - `202701010006_add_booking_session_hours.sql` *(applied & verified; adds nullable `session_hours integer` with `5..12` CHECK)*
- **Edge Functions Deployed:**
  - `submit-booking-inquiry` (**v8**, `ACTIVE`, `verify_jwt = false`, supports optional `eventStartTime` & `sessionHours`, `reply_to` + branded customer receipt email via Resend, 1-tap Google Calendar template link in admin notification email)
  - `get-calendar-availability` (**v4**, `ACTIVE`, `verify_jwt = false`, reads `GOOGLE_CALENDAR_ICAL_URL`, strips all PII, applies 1.5 hr buffer + 2 events/day capacity, `MAX_LOOKAHEAD_DAYS = 400`)
- **Seed Data:** None. No fabricated client events, testimonials, or bookings were inserted.

Existing unrelated projects (`onewallet`, `EVE`, `on time`) were not modified.

### Required Public Environment Variables (`.env.local` / Vercel)
```env
VITE_SUPABASE_URL=https://vbsrbddfurjxjbgaanrv.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable key: sb_publishable_...>
```
> Only publishable/anon keys belong in frontend bundles. Never prefix `service_role`, secret keys, or email API keys with `VITE_`.

---

## 2. Database Schema (`public`)

All timestamp triggers use `public.handle_updated_at()` (`SECURITY INVOKER`, `set search_path = ''`).

### Active v1 Tables

#### `portfolio_events`
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `slug` | `text` | `NOT NULL UNIQUE`, lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) |
| `title` | `text` | `NOT NULL`, 1–200 chars |
| `category` | `text` | CHECK: `Birthdays`, `University Events`, `Corporate Events`, `Weddings & Celebrations`, `Private Events` |
| `description` | `text` | Nullable, max 2,000 chars |
| `event_date` | `date` | Nullable |
| `location` | `text` | Nullable, max 200 chars |
| `cover_image_url` | `text` | Nullable |
| `is_featured` | `boolean` | `NOT NULL DEFAULT false` |
| `is_published` | `boolean` | `NOT NULL DEFAULT false` |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `created_at` / `updated_at` | `timestamptz` | Auto-maintained |

#### `portfolio_photos`
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `event_id` | `uuid` | FK → `portfolio_events(id) ON DELETE CASCADE` |
| `url` | `text` | `NOT NULL`, 1–2,048 chars |
| `alt_text` | `text` | `NOT NULL`, 1–500 chars |
| `aspect_ratio` | `text` | Nullable; CHECK: `portrait`, `landscape`, `square` |
| `width` / `height` | `integer` | Nullable; CHECK `> 0` when set |
| `display_order` | `integer` | `NOT NULL DEFAULT 0` |
| `created_at` | `timestamptz` | `DEFAULT now()` |

#### `booking_inquiries`
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `reference_code` | `text` | `NOT NULL UNIQUE`, default `EMP-YYMMDD-XXXXXX`, CHECK `^EMP-[A-Z0-9-]{4,24}$` |
| `client_name` | `text` | `NOT NULL`, 2–120 chars |
| `contact_info` | `text` | `NOT NULL`, 3–200 chars |
| `event_name` | `text` | `NOT NULL`, 2–160 chars |
| `event_type` | `text` | CHECK: 5 portfolio categories + `Other` |
| `event_date` | `date` | `NOT NULL` |
| `event_start_time` | `text` | Nullable; CHECK `^([01][0-9]|2[0-3]):[0-5][0-9]$` (24-hr `Asia/Manila`) |
| `session_hours` | `integer` | Nullable; CHECK `BETWEEN 5 AND 12` (defaults to `5`) |
| `event_location` | `text` | `NOT NULL`, 2–240 chars |
| `expected_guests` | `integer` | CHECK `BETWEEN 1 AND 5000` |
| `preferred_service` | `text` | `NOT NULL`, 2–160 chars |
| `additional_requirements` | `text` | Nullable, max 2,000 chars |
| `status` | `text` | `DEFAULT 'new'`, CHECK: `new`, `reviewing`, `confirmed`, `declined`, `archived` |
| `admin_notes` | `text` | Nullable, max 4,000 chars |
| `created_at` / `updated_at` | `timestamptz` | Auto-maintained |

### Future-Ready Tables (Schema Only — Admin-Only RLS in v1)
- `admin_profiles` (`id uuid PK → auth.users ON DELETE CASCADE`, `email`, `full_name`, `role` CHECK `owner|manager|staff`, `created_at`, `updated_at`)
- `client_galleries` (`id`, `portfolio_event_id → portfolio_events ON DELETE SET NULL`, `slug`, `title`, `event_date`, `password_hash`, `is_protected`, `expires_at`, `download_enabled`, `is_active`, `created_at`, `updated_at`)
- `organization_frames` (`id`, `organization_name`, `frame_title`, `print_format` CHECK `1x4|2x8|4x6|custom`, `asset_path`, `is_active`, `created_at`)

### Indexes
- `idx_portfolio_events_published_featured_order` on `portfolio_events (is_published, is_featured, display_order asc, event_date desc nulls last, created_at desc)`
- `idx_portfolio_events_category` on `portfolio_events (category)`
- `idx_portfolio_photos_event_order` on `portfolio_photos (event_id, display_order asc, created_at asc)`
- `idx_booking_inquiries_status_created_at` on `booking_inquiries (status, created_at desc)`
- `idx_client_galleries_portfolio_event_id` on `client_galleries (portfolio_event_id)`

---

## 3. Row Level Security (RLS) Matrix

Helper: `private.is_admin()` (`SECURITY DEFINER`, `STABLE`, `set search_path = ''`) — defined in [`202612280003_private_is_admin_and_rls_date_check.sql`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/supabase/migrations/202612280003_private_is_admin_and_rls_date_check.sql) to replace `public.is_admin()`.
- Placed in the non-exposed `private` schema (not exposed via PostgREST `/rest/v1/rpc/*`).
- `USAGE` on schema `private` and `EXECUTE` on `private.is_admin()` are **revoked** from `public` and `anon`, and granted only to `authenticated` and `service_role`.
- Checks `exists (select 1 from public.admin_profiles ap where ap.id = (select auth.uid()))`.
- Moving the helper out of `public` resolved Supabase Security Advisor lint `0029_authenticated_security_definer_function_executable` (`0` warnings verified).

| Table | `anon` | `authenticated` (non-admin) | `authenticated` (admin) |
| :--- | :--- | :--- | :--- |
| `portfolio_events` | `SELECT` where `is_published = true` | `SELECT` where `is_published = true` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `portfolio_photos` | `SELECT` where parent event `is_published = true` | `SELECT` where parent event `is_published = true` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `booking_inquiries` | `INSERT` only (`status = 'new'`, `admin_notes IS NULL`, `event_date >= (now() at time zone 'Asia/Manila')::date`) | `INSERT` only (`status = 'new'`, `admin_notes IS NULL`, `event_date >= (now() at time zone 'Asia/Manila')::date`) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `admin_profiles` | Denied | Denied | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `client_galleries` | Denied | Denied | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `organization_frames` | Denied | Denied | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |

Explicit table grants match the RLS matrix (`anon` has only `SELECT` on portfolio tables and `INSERT` on `booking_inquiries`).

---

## 4. Storage Bucket: `portfolio-media`
- **Visibility:** Public read
- **File size limit:** 10 MB (`10485760` bytes)
- **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`, `image/avif`
- **Policies on `storage.objects`:**
  - `SELECT` for `anon` and `authenticated` where `bucket_id = 'portfolio-media'`
  - `INSERT`, `UPDATE`, `DELETE` restricted to `authenticated` admins (`(select private.is_admin())` after `202612280003`)

---

## 5. Edge Function: `submit-booking-inquiry` (v3)
- **Endpoint:** `POST https://vbsrbddfurjxjbgaanrv.supabase.co/functions/v1/submit-booking-inquiry`
- **Source:** [`supabase/functions/submit-booking-inquiry/index.ts`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/supabase/functions/submit-booking-inquiry/index.ts)
- **JWT Verification:** `verify_jwt = false` (supports both modern `sb_publishable_...` keys and legacy `anon` keys without `Invalid JWT` rejections; performs full input validation server-side).
- **Body Limit:** Enforces a strict **32 KB (`32768` bytes)** cap on both `Content-Length` header and actual UTF-8 byte length read via `req.text()`, returning `413` even for chunked requests without `Content-Length`.
- **CORS:** Controlled via `ALLOWED_ORIGIN` secret (comma-separated origins allowed). When configured and a browser `Origin` header is not in the allowlist, returns `403` (`Origin not allowed.`) with `Access-Control-Allow-Origin: null`. Allows `POST, OPTIONS`. Falls back to `*` only when `ALLOWED_ORIGIN` is unset.
- **Database Write:** Reads privileged key from `SUPABASE_SECRET_KEYS['default']`, falling back to `SUPABASE_SERVICE_ROLE_KEY`. Forces `status = 'new'` and `admin_notes = null`. Accepts an optional validated `referenceCode` (`^EMP-\d{6}-[A-F0-9]{6}$`), generates an `Asia/Manila`-dated code if omitted, and retries once on `23505` (`unique_violation`).
- **Email Notification:** Best-effort Resend API call with a **5 s timeout** (`AbortSignal.timeout(5000)`). Emits a `console.warn` naming missing secret key(s) (never values) when `RESEND_API_KEY` or `ADMIN_NOTIFICATION_EMAIL` is unset.
- **Anti-abuse hook:** Inline comment marks the pre-parse entry point for Cloudflare Turnstile verification and/or IP-based rate limiting prior to custom-domain launch.

### Request Body (`BookingInquiryInput` + optional `referenceCode`)
```json
{
  "clientName": "string (2-120 chars)",
  "contactInfo": "string (3-200 chars)",
  "eventName": "string (2-160 chars)",
  "eventType": "Birthdays | University Events | Corporate Events | Weddings & Celebrations | Private Events | Other",
  "eventDate": "YYYY-MM-DD (>= today in Asia/Manila)",
  "eventLocation": "string (2-240 chars)",
  "expectedGuests": 120,
  "preferredService": "string (2-160 chars)",
  "additionalRequirements": "optional string (<= 2000 chars; client UI enforces <= 1500)",
  "referenceCode": "optional EMP-YYMMDD-XXXXXX"
}
```

### Responses
- **`201 Created`:**
  ```json
  {
    "success": true,
    "referenceId": "EMP-261228-A1B2C3",
    "message": "Thank you for inquiring with Empress and Co. Your request has been received and our team will reach out shortly.",
    "mode": "edge-function"
  }
  ```
- **`400 Bad Request`** (validation error):
  ```json
  {
    "success": false,
    "message": "Please review the highlighted fields and try again.",
    "fieldErrors": { "eventDate": "Event date cannot be in the past." },
    "mode": "edge-function"
  }
  ```
- **`403 Forbidden`** (disallowed browser `Origin`), **`405 Method Not Allowed`**, **`413 Payload Too Large`**, **`500 Internal Server Error`** with `{ success: false, message, mode: "edge-function" }`.

### Launch Secrets Checklist (Edge Functions → Secrets)
Configure via Supabase Dashboard (**Edge Functions → Secrets**) or CLI (`supabase secrets set`). Never place these in `.env.local` with a `VITE_` prefix:
| Secret | Status / Action | Purpose |
| :--- | :--- | :--- |
| `GOOGLE_CALENDAR_ICAL_URL` | Optional (enables live calendar sync) | Secret Google Calendar iCal URL (`https://...basic.ics`) for `get-calendar-availability`. See [CALENDAR_AVAILABILITY_SETUP.md](file:///c:/Users/LOQ/Documents/PROJECTS/empress/docs/CALENDAR_AVAILABILITY_SETUP.md) |
| `ALLOWED_ORIGIN` | Required before custom-domain launch | Comma-separated allowed browser origin(s) for CORS; rejects unlisted origins with `403` |
| `RESEND_API_KEY` | Recommended for launch | Resend API key for admin booking email notifications (warns in logs if unset) |
| `ADMIN_NOTIFICATION_EMAIL` | Recommended for launch | Recipient email for new booking alerts (warns in logs if unset) |
| `RESEND_FROM_EMAIL` | Optional | Verified sender address (defaults to Resend onboarding sender) |
| Turnstile / IP rate limiter | Future launch hardening | Plug into the anti-abuse hook in `submit-booking-inquiry/index.ts` |

Email notifications are strictly best-effort: missing secrets, API failures, or 5 s timeouts never prevent the booking inquiry from being saved in PostgreSQL.

---

## 6. Edge Function: `get-calendar-availability`
- **Endpoint:** `GET` / `POST` `https://vbsrbddfurjxjbgaanrv.supabase.co/functions/v1/get-calendar-availability`
- **Source:** [`supabase/functions/get-calendar-availability/index.ts`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/supabase/functions/get-calendar-availability/index.ts) + [`ical.ts`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/supabase/functions/get-calendar-availability/ical.ts)
- **JWT Verification:** `verify_jwt = false`
- **Privacy Guarantee:** Only scheduling properties (`DTSTART`, `DTEND`, `DURATION`, `RRULE`, `EXDATE`, `RECURRENCE-ID`, `STATUS`, `TRANSP`) are parsed. `SUMMARY`, `DESCRIPTION`, `LOCATION`, `ATTENDEE`, `ORGANIZER`, and `UID` are never returned.
- **Rules:** `Asia/Manila` (UTC+8), **5-hour** standard session, **1.5-hour (`90` min)** automatic before/after buffer, up to **2 non-overlapping events/day**.
- **Caching & Limits:** `60 req / 5 min` per-isolate rate limit, `3 min` fresh cache (`30 min` stale fallback), `6 s` fetch timeout, `2 MB` body cap, `180` day max query range, `365` day max lookahead.
- **Graceful unconfigured response (`200 OK`):** Returns `{ configured: false, timezone: "Asia/Manila", sessionHours: 5, bufferMinutes: 90, maxEventsPerDay: 2, from, to, days: {}, fetchedAt }` when `GOOGLE_CALENDAR_ICAL_URL` is unset.

---

## 7. Frontend Service Layer

### `src/lib/supabase.ts`
Exports `isSupabaseConfigured: boolean` and `supabase: SupabaseClient | null`. Reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, validates the URL format, configures `auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }` (v1 is anon-only), and never throws when unconfigured.

### `src/services/portfolioService.ts`
- `fetchPublishedPortfolioEvents(filter?: PortfolioFilter): Promise<PortfolioQueryResult>`
- `fetchFeaturedPortfolioEvents(limit?: number): Promise<PortfolioQueryResult>`

Filters strictly to `is_published = true`, maps snake_case columns to camelCase `PortfolioEvent` / `PortfolioPhoto`, sorts events by `displayOrder ASC, eventDate DESC NULLS LAST, createdAt DESC` and photos by `displayOrder ASC, createdAt ASC`. Returns `{ events: [], source: 'unconfigured' }` when Supabase is not configured.

### `src/services/bookingService.ts`
- `generateReferenceCode(prefix?: 'EMP' | 'PREVIEW'): string` — uses `Asia/Manila` `YYMMDD` + 6 uppercase hex chars.
- `submitBookingInquiry(input: BookingInquiryInput): Promise<BookingSubmissionResult>`

Submission flow:
1. **Unconfigured (`local-preview`):** Returns `{ success: true, mode: 'local-preview', referenceId: 'PREVIEW-...', message }` without claiming the inquiry was saved or emailed.
2. **Primary (`edge-function`):** Generates one `referenceCode` per submission attempt and invokes `submit-booking-inquiry`.
   - HTTP `200` with `{ success: false, message, fieldErrors }` returns the server's message/field errors.
   - HTTP `400` / `422`: parses `response.clone().json()` and surfaces `fieldErrors` directly.
   - HTTP `401` / `403`: returns `"Booking service is temporarily unavailable. Please try again later."` (no fallback).
   - HTTP `429`: returns `"Too many requests. Please wait a moment and try again."` (no fallback).
   - HTTP `5xx` / other non-`404` `4xx`: returns error without falling back (prevents duplicate inserts if DB succeeded before email failed).
3. **Fallback (`supabase`):** Runs **only** on HTTP `404` (undeployed) or network/relay errors (`FunctionsFetchError` / `FunctionsRelayError`). Performs a direct `INSERT` into `booking_inquiries` reusing the same `referenceCode` (without `.select()`, since `anon` has no `SELECT` policy), and retries once with a fresh code on `23505` (`unique_violation`).
