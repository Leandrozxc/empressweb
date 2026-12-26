# Changelog

All notable changes verified by each owning agent are recorded here.

## [0.1.0] — 2026-12-26
### Phase 0 & 0.5 — Scaffolding & Shared Contracts (Agent 1)
- Completed repository and environment audit (Node `v24.22.2`, npm `11.19.1`, Git `2.51.0`).
- Connected Supabase MCP plugin (`Leandrozxc's Org`).
- Initialized Vite 6 + React 19 + TypeScript (strict) + Tailwind CSS v4 + Vitest configuration.
- Created shared domain and future-architecture TypeScript contracts in `src/types/`.
- Created core shared documentation: `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `COMPONENT_CONTRACTS.md`, `DEVELOPMENT_ROADMAP.md`, `CHANGELOG.md`.

### Phase 1 — Brand & Design System (Agent 2, reviewed by Agent 1)
- Added EMPress and Co. editorial design system (`docs/DESIGN_SYSTEM.md`) with WCAG 2.1 contrast audit (including `#7C6522` Antique Gold Ink for accessible text on Soft White).
- Created Tailwind CSS v4 `@theme` design tokens (`src/styles/theme.css`) and global base styles, surface-aware focus rings, and `prefers-reduced-motion` safeguards (`src/styles/globals.css`).

### Phase 2 — Public Website (Agent 3)
- Built EMPress and Co. UI primitives (`BrandLogo`, `Button`, `Container`, `SectionHeading`, `Reveal`, `Lightbox`), layout shell (`PageShell`, `Navbar`, `Footer`, `ScrollToTop`), portfolio/service specimens, data/form hooks (`usePortfolio`, `useBookingForm` with Zod validation), and all five editorial pages (`HomePage`, `PortfolioPage`, `ServicesPage`, `AboutPage`, `BookPage`) with honest empty states, WCAG AA contrast, and reduced-motion support.

### Phase 3 — Backend Integration & Supabase Provisioning (Agent 4)
- Provisioned dedicated Supabase project `empress-web` (`vbsrbddfurjxjbgaanrv`, `ap-southeast-1`, `ACTIVE_HEALTHY`) without touching existing org projects.
- Added initial schema migration (`202612260001_initial_schema.sql`) and strict RLS/storage policy migration (`202612260002_rls_policies.sql`) with zero fabricated seed data.
- Deployed `submit-booking-inquiry` Deno Edge Function with server-side validation, CORS control, privileged inserts, and optional best-effort Resend email notifications.
- Implemented `src/lib/supabase.ts`, `src/services/portfolioService.ts`, `src/services/bookingService.ts`, and `docs/API_DOCUMENTATION.md`.

### Integration Gate (Agent 1)
- Wired `src/App.tsx` with `MotionConfig`, `BrowserRouter`, `ScrollToTop`, `PageShell`, and routes (`/`, `/portfolio`, `/services`, `/about`, `/book`, `*` fallback).
- Created gitignored `.env.local` with public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

### Phase 4 — QA, Performance, SEO & Code-Splitting (Agent 5, Agent 6, Agent 1)
- **SEO & Deployment (Agent 6):** Enriched `index.html` with Google Fonts (`Cormorant Garamond`, `DM Sans`), SEO/Open Graph/Twitter Card tags, verified-only JSON-LD `LocalBusiness`, `<noscript>` fallback; added `public/favicon.svg`, `public/robots.txt`, `public/sitemap.xml`, `vercel.json`, and `docs/PERFORMANCE_SEO_AUDIT.md`.
- **QA Suite (Agent 5):** Added `tests/` (4 test suites, 35 tests) and `docs/QA_REPORT.md`. Secret/RLS/content integrity audit clean; 0 P0 issues.
- **Code-Splitting (Agent 1):** Added `React.lazy` + `<Suspense>` for secondary routes in `src/App.tsx` and `manualChunks` in `vite.config.ts`, reducing main entry JS from `805.07 kB` to `292.24 kB` (`89.66 kB` gzip) with zero Vite warnings.
- **Routed Fixes (Agents 3 & 4):** Fixed mobile drawer focus trap (`Navbar.tsx`), strict calendar rollover & Manila past-date validation (`useBookingForm.ts` + Edge Function v2 re-deployed to `vbsrbddfurjxjbgaanrv`), 32 KB payload guard, `PortfolioCard.tsx` single accessible button & `altText`, `Footer.tsx` `rel="noopener noreferrer"`, `Lightbox.tsx` `decoding="async"`, and `bookingService.ts` fallback cleanup.
- **Verification:** `npx tsc -b --noEmit` exit 0, `npm test` **35/35 passed**, `npm run build` exit 0 (5.50s). Note: Live Chrome visual inspection paused because Chrome remote debugging (`DevToolsActivePort`) is not enabled on this machine.

### Official Brand Logo Integration (Agents 3 & 6)
- Integrated official unmodified `src/assets/empress_primary_logo.png` into `BrandLogo.tsx` (`variant="light"`, used in Navbar, mobile drawer, and Footer) and `src/assets/empress_e_watermark_symbol.png` (`symbolOnly` prop + Hero print-strip specimen plate).
- Updated `src/assets/README.md` to reflect installed logo assets and optional remaining drop-ins (`empress-logo-dark.*`, `hero-featured.*`).
- Copied `empress_e_watermark_symbol.png` verbatim to `public/favicon.png` (SHA-256 verified), removed placeholder `public/favicon.svg`, and updated `index.html` icon links.
