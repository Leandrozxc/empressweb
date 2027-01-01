# Empress and Co. — Technical Architecture

## Stack
- **Frontend:** React 19, TypeScript (strict), Vite 6, React Router v7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme` tokens in `src/styles/`)
- **Motion:** `motion` (`motion/react`) with global `prefers-reduced-motion` respect
- **Forms & Validation:** React Hook Form + Zod
- **Icons:** Lucide React
- **Backend:** Supabase (PostgreSQL, Row Level Security, Storage, Deno Edge Functions)
- **Testing:** Vitest + React Testing Library (`jsdom`) + Browser visual verification
- **Hosting:** Vercel (SPA rewrites via `vercel.json`, preview URLs without custom domain)

## Repository Ownership Map
| Path | Owner |
| :--- | :--- |
| `package.json`, `tsconfig*.json`, `vite.config.ts`, `src/main.tsx`, `src/App.tsx`, `src/types/`, `docs/PROJECT_OVERVIEW.md`, `docs/ARCHITECTURE.md`, `docs/COMPONENT_CONTRACTS.md`, `docs/DEVELOPMENT_ROADMAP.md`, `docs/CHANGELOG.md` | Agent 1 (Architect) |
| `docs/DESIGN_SYSTEM.md`, `src/styles/` | Agent 2 (UI/UX Designer) |
| `src/components/`, `src/pages/`, `src/hooks/`, `src/assets/` | Agent 3 (Frontend Developer) |
| `supabase/`, `src/lib/supabase.ts`, `src/services/`, `docs/API_DOCUMENTATION.md` | Agent 4 (Backend Developer) |
| `tests/`, `docs/QA_REPORT.md` | Agent 5 (QA Engineer) |
| `index.html`, `public/`, `vercel.json`, `docs/PERFORMANCE_SEO_AUDIT.md` | Agent 6 (Performance & SEO) |

## Routing Architecture
- `/` — `HomePage`
- `/portfolio` — `PortfolioPage`
- `/portfolio/:slug` — `EventDocumentationPage`
- `/services` — `ServicesPage`
- `/about` — `AboutPage`
- `/book` — `BookPage`
- `*` — Redirect back to `/`

## Data & Security Architecture
- **Public Browser Client (`src/lib/supabase.ts`):** Uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only. Never embeds `service_role` keys or email API keys.
- **Graceful Fallback:** If Supabase env vars are not configured yet (e.g., local preview), `portfolioService` returns an empty published dataset and `bookingService` performs full validation and returns a clear `local-preview` status without crashing the UI.
- **Inquiry Submission Path:**
  1. Client validates with Zod and calls `submitBookingInquiry(input)`.
  2. Public inquiries submit exclusively through the Supabase Edge Function `submit-booking-inquiry` (honeypot, IP rate limit, server-side validation, idempotent `23505`, DB insert via privileged role, and optional Resend admin/customer email). Direct `anon` PostgREST `INSERT` on `public.booking_inquiries` is revoked.
- **Database Tables (v1 active):** `booking_inquiries`, `portfolio_events`, `portfolio_photos`.
- **Database Tables (future-ready, locked by RLS):** `admin_profiles`, `client_galleries`, `organization_frames`.
- **Storage Bucket:** `portfolio-media` (public read for published portfolio photography; admin-only write).

## Environment Variables
See `.env.example`. Only `VITE_*` variables are exposed to client code. `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`, and `ALLOWED_ORIGIN` live strictly in Supabase Edge Function secrets.
