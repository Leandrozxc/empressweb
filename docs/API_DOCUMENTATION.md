# EMPress and Co. — Backend & API Documentation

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
- **Edge Function Deployed:** `submit-booking-inquiry` (`ACTIVE`, `verify_jwt: false`)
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
- `organization_frames` (`id`, `organization_name`, `frame_title`, `print_format` CHECK `1x4|2x6|custom`, `asset_path`, `is_active`, `created_at`)

### Indexes
- `idx_portfolio_events_published_featured_order` on `portfolio_events (is_published, is_featured, display_order asc, event_date desc nulls last, created_at desc)`
- `idx_portfolio_events_category` on `portfolio_events (category)`
- `idx_portfolio_photos_event_order` on `portfolio_photos (event_id, display_order asc, created_at asc)`
- `idx_booking_inquiries_status_created_at` on `booking_inquiries (status, created_at desc)`
- `idx_client_galleries_portfolio_event_id` on `client_galleries (portfolio_event_id)`

---

## 3. Row Level Security (RLS) Matrix

Helper: `public.is_admin()` (`SECURITY DEFINER`, `STABLE`, `set search_path = ''`).
- `EXECUTE` is **revoked** from `public` and `anon`, and granted only to `authenticated` and `service_role`.
- Checks `exists (select 1 from public.admin_profiles ap where ap.id = (select auth.uid()))`.
- Note on Supabase Security Advisor lint `0029_authenticated_security_definer_function_executable`: this warning is expected and safe because `public.is_admin()` takes no arguments, returns only a boolean for the caller's own `auth.uid()`, and must be executable by `authenticated` for RLS policy evaluation.

| Table | `anon` | `authenticated` (non-admin) | `authenticated` (admin) |
| :--- | :--- | :--- | :--- |
| `portfolio_events` | `SELECT` where `is_published = true` | `SELECT` where `is_published = true` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `portfolio_photos` | `SELECT` where parent event `is_published = true` | `SELECT` where parent event `is_published = true` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `booking_inquiries` | `INSERT` only (`status = 'new'`, `admin_notes IS NULL`) | `INSERT` only (`status = 'new'`, `admin_notes IS NULL`) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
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
  - `INSERT`, `UPDATE`, `DELETE` restricted to `authenticated` admins (`(select public.is_admin())`)

---

## 5. Edge Function: `submit-booking-inquiry`
- **Endpoint:** `POST https://vbsrbddfurjxjbgaanrv.supabase.co/functions/v1/submit-booking-inquiry`
- **Source:** [`supabase/functions/submit-booking-inquiry/index.ts`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/supabase/functions/submit-booking-inquiry/index.ts)
- **JWT Verification:** `verify_jwt = false` (supports both modern `sb_publishable_...` keys and legacy `anon` keys without `Invalid JWT` rejections; performs full input validation server-side).
- **CORS:** Controlled via `ALLOWED_ORIGIN` secret (comma-separated origins allowed); falls back to `*` if unset. Allows `POST, OPTIONS`.
- **Database Write:** Reads privileged key from `SUPABASE_SECRET_KEYS['default']`, falling back to `SUPABASE_SERVICE_ROLE_KEY`. Forces `status = 'new'` and `admin_notes = null`.

### Request Body (`BookingInquiryInput`)
```json
{
  "clientName": "string (2-120 chars)",
  "contactInfo": "string (3-200 chars)",
  "eventName": "string (2-160 chars)",
  "eventType": "Birthdays | University Events | Corporate Events | Weddings & Celebrations | Private Events | Other",
  "eventDate": "YYYY-MM-DD",
  "eventLocation": "string (2-240 chars)",
  "expectedGuests": 120,
  "preferredService": "string (2-160 chars)",
  "additionalRequirements": "optional string (<= 2000 chars)"
}
```

### Responses
- **`201 Created`:**
  ```json
  {
    "success": true,
    "referenceId": "EMP-261226-A1B2C3",
    "message": "Thank you for inquiring with EMPress and Co. Your request has been received and our team will reach out shortly.",
    "mode": "edge-function"
  }
  ```
- **`400 Bad Request`** (validation error):
  ```json
  {
    "success": false,
    "message": "Please review the highlighted fields and try again.",
    "fieldErrors": { "eventDate": "Please provide a valid event date (YYYY-MM-DD)." },
    "mode": "edge-function"
  }
  ```
- **`405 Method Not Allowed`** / **`500 Internal Server Error`** with `{ success: false, message, mode: "edge-function" }`.

### Optional Edge Function Secrets
Configure via Supabase Dashboard (**Edge Functions → Secrets**) or CLI (`supabase secrets set`). Never place these in `.env.local` with a `VITE_` prefix:
| Secret | Purpose |
| :--- | :--- |
| `ALLOWED_ORIGIN` | Allowed browser origin(s) for CORS (comma-separated for multiple domains) |
| `RESEND_API_KEY` | Optional Resend API key for admin email notifications |
| `ADMIN_NOTIFICATION_EMAIL` | Recipient email for new booking alerts (email skipped cleanly if unset) |
| `RESEND_FROM_EMAIL` | Optional verified sender address (defaults to Resend onboarding sender) |

Email notifications are strictly best-effort: missing secrets or email API failures never prevent the booking inquiry from being saved in PostgreSQL.

---

## 6. Frontend Service Layer

### `src/lib/supabase.ts`
Exports `isSupabaseConfigured: boolean` and `supabase: SupabaseClient | null`. Reads only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, validates the URL format, and never throws when unconfigured.

### `src/services/portfolioService.ts`
- `fetchPublishedPortfolioEvents(filter?: PortfolioFilter): Promise<PortfolioQueryResult>`
- `fetchFeaturedPortfolioEvents(limit?: number): Promise<PortfolioQueryResult>`

Filters strictly to `is_published = true`, maps snake_case columns to camelCase `PortfolioEvent` / `PortfolioPhoto`, sorts events by `displayOrder ASC, eventDate DESC NULLS LAST, createdAt DESC` and photos by `displayOrder ASC, createdAt ASC`. Returns `{ events: [], source: 'unconfigured' }` when Supabase is not configured.

### `src/services/bookingService.ts`
- `submitBookingInquiry(input: BookingInquiryInput): Promise<BookingSubmissionResult>`

Submission flow:
1. **Unconfigured (`local-preview`):** Returns `{ success: true, mode: 'local-preview', referenceId: 'PREVIEW-...', message }` without claiming the inquiry was saved or emailed.
2. **Primary (`edge-function`):** Invokes `submit-booking-inquiry`. If the Edge Function returns a `4xx` validation error (excluding `404`), surfaces `fieldErrors` directly without bypassing server validation.
3. **Fallback (`supabase`):** If the Edge Function is unreachable/not deployed (`404`, `5xx`, or network/relay error), performs a direct `INSERT` into `booking_inquiries` (without `.select()`, since `anon` has no `SELECT` policy) and returns a generated `EMP-YYMMDD-XXXXXX` reference code.
