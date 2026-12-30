# EMPress and Co. — Official Website

Official minimalist photobooth studio website for **EMPress and Co.** (Cebu, Philippines), built with **React 19**, **TypeScript**, **Vite 6**, **Tailwind CSS v4**, **Motion**, and **Supabase**.

## Features
- **Editorial Public Pages:** Home (`HeroShowcase` dual-proof carousel + 6-act scrollytelling), Portfolio (`Event Galleries` & separate `Custom Print Archive`), Dedicated Event Documentation pages (`/portfolio/:slug`), Services (`2×8 → 1×4` twin strips & `4×6` landscape cards, *"How Quotes & Pricing Work"*, QR timelapse & soft-copy access, FAQ accordion, venue specs), About Us (parent brand + verified studio channels), and inquiry-first Check Availability workflow.
- **Tactile Event Galleries & Lightbox:** Live `5:4` (`1600×1280`) booth coverage cards plus warm-linen flatlay mats for print-strip archives, adaptive 1–2 photo grids, Prev/Next event navigation, and keyboard/touch-drag/zoom Lightbox viewing.
- **Inquiry-First Booking System:** 9-field Zod-validated form (optional `eventName`, strict `contactInfo`, `Asia/Manila` date parity, 5-step process visible above the form on mobile, explicit non-confirmation notices, honeypot, retry-safe `referenceCode`) submitting to `submit-booking-inquiry` Supabase Edge Function (server validation, per-isolate IP rate limiting, Resend email notification support, and graceful `local-preview` fallback when unconfigured).
- **No Unverified Claims:** Zero fabricated clients, event dates, venues, prices, testimonials, or online payment collection in v1.

## Local Development

### Prerequisites
- Node.js 20+ (tested on Node `v24.22.2`)
- npm 10+

### Setup
```bash
npm install
cp .env.example .env.local
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (publishable key)
npm run dev
```

### Scripts
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server at `http://localhost:5173` |
| `npm run typecheck` | Run full strict TypeScript check (`tsc -b --noEmit`) |
| `npm test` | Run Vitest + React Testing Library suite |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

## Environment Variables

See [`.env.example`](./.env.example).

### Browser-Safe Variables (`VITE_*` — set in `.env.local` and Vercel)
| Variable | Purpose |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase **publishable / anon** key (never a `service_role` or secret key) |
| `VITE_CONTACT_EMAIL` | Optional public studio email shown in Footer, About, & confirmation screen |
| `VITE_CONTACT_PHONE` | Optional public phone/Viber override (defaults to `+63 916 734 7200`) |
| `VITE_INSTAGRAM_URL` | Optional Instagram profile URL override (defaults to `@_empressco`) |
| `VITE_FACEBOOK_URL` | Optional Facebook page URL override (defaults to `@empressnco`) |
| `VITE_TIKTOK_URL` | Optional TikTok profile URL override (defaults to `@_empressco`) |

### Server-Only Secrets (Supabase Edge Function Secrets — NEVER prefix with `VITE_`)
Set via Supabase Dashboard → Edge Functions → Secrets or `supabase secrets set`:
- `RESEND_API_KEY` — Resend API key for admin booking inquiry alerts
- `ADMIN_NOTIFICATION_EMAIL` — Destination inbox for new booking inquiries
- `RESEND_FROM_EMAIL` — Domain-verified sender address (required for production delivery)
- `ALLOWED_ORIGIN` — Comma-separated allowed browser origin(s) for CORS

## Supabase Setup
Project migrations live in `supabase/migrations/` and the booking Edge Function lives in `supabase/functions/submit-booking-inquiry/`. See [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) for schema, RLS policies, and deployment details.

## Deployment (Vercel)
`vercel.json` configures SPA rewrites, strict security headers (including CSP and HSTS), immutable caching for `/assets/*` and `/gallery/*`, and revalidation for `/index.html`.
Before launching on a custom domain, complete the launch checklist in [`docs/PERFORMANCE_SEO_AUDIT.md`](./docs/PERFORMANCE_SEO_AUDIT.md).

## Documentation Index
- [`docs/PROJECT_OVERVIEW.md`](./docs/PROJECT_OVERVIEW.md) — Goals & brand rules
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Technical architecture & ownership
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — Tokens, typography & WCAG contrast
- [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) — Supabase schema, RLS & Edge Function
- [`docs/QA_REPORT.md`](./docs/QA_REPORT.md) — Functional & automated test reports
- [`docs/PHOTO_QA_REPORT.md`](./docs/PHOTO_QA_REPORT.md) — Curated media QA report
- [`docs/PERFORMANCE_SEO_AUDIT.md`](./docs/PERFORMANCE_SEO_AUDIT.md) — Bundle, CWV & SEO launch checklist
- [`docs/SCROLLTELLING_PROPOSAL.md`](./docs/SCROLLTELLING_PROPOSAL.md) — Future scrollytelling architecture proposal
- [`docs/CHANGELOG.md`](./docs/CHANGELOG.md) — Verified change log
