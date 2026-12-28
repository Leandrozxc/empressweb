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

### Multi-Agent Photo Curation & Asset Integration
- **Stage 1 — Asset Audit (`docs/ASSET_AUDIT.md`):** Read-only scan of `867` files (`360` Documentations, `507` Soft Copies) across `60` labeled contact sheets (`25` Documentation, `35` Soft Copy). Identified `15` non-standard files (`.MOV`/`.HEIC`), `18` filename-flagged test shots, `1` blurry macro shot, and `1` miscategorized photostrip (`IMG_8337.JPG`).
- **Stage 2 — Curation (`docs/CURATION_DOCUMENTATIONS.md`, `docs/CURATION_SOFT_COPIES.md`):** Visually inspected all `60` contact sheets and `60` high-res finalists. Approved **14** branded Documentation visuals (logo + `@empressnco` / `@_empressco` / `+63 916 734 7200` contact bar across 7 events; `PSYCH - Documentations` flagged with 0 branded assets), **18** expressive Soft Copies across all 7 events, and **Hero #1** (`UC Tourism Masquerade Ball` Midnight Navy ornate strip).
- **Stage 3 — Optimization:** Exported WebPs without modifying originals (`14` docs `2.20 MB` total, `18` soft copies `3.61 MB` total, `src/assets/hero-featured.webp` `278.0 KB`). Added `src/assets/incoming/` to `.gitignore`.
- **Stage 4 — Integration:** Added `src/data/curatedGallery.ts` and `SoftCopyCard.tsx`; updated `PortfolioCard.tsx`, `portfolioUtils.ts`, `PortfolioPage.tsx`, and `HomePage.tsx` with uncropped aspect-ratio framing (`aspect-square` / `aspect-[2/3]` / `aspect-[3/2]` + `object-contain`), `loading="lazy"`, and seamless Supabase live-data fallback.
- **Stage 5 — QA (`docs/PHOTO_QA_REPORT.md`):** Verified `867/867` untouched originals, `32/32` exported WebP matches, 9 high-res visual spot-checks, `npx tsc -b --noEmit` (exit 0), `npm test` (**36/36 passed**), and `npm run build` (exit 0). Zero P0/P1 code defects; 5 P2 notes logged for optional owner/polish review.

### Uniform `5:4` Event Documentation Covers & Dedicated `/portfolio/:slug` Pages
- **Documentation Re-curation (`docs/CURATION_DOCUMENTATIONS.md`):** Standardized all `7` branded events onto identical `1800×1440` (`5:4`) live-event/print-proof photos featuring the bottom-left gold `e` monogram + bottom-right contact/CTA bar (`33` approved total: `7` covers + `26` gallery photos; zero `1080×1080` collage cards, zero dimmed title slides, zero `SOFT COPIES`; replaced `PICECUP/19.png` with `45.png`).
- **Asset Export:** Cleared 14 obsolete mixed-format exports in `public/gallery/documentations/` and exported 33 uniform `1600×1280` WebPs (`5.23 MB` total, avg `162.2 KB`). `src/assets/incoming/` (`867` files) and `public/gallery/soft-copies/` (`18` files) untouched.
- **UI & Routing:** Rebuilt `PortfolioCard.tsx` as one identical full-card clickable `aspect-[5/4]` cover component (`object-cover`, `width={1600}`, `height={1280}`, `min-h-[5.5rem]` equal-height footer); added reusable `EventDocumentationPage.tsx` at `/portfolio/:slug` in `src/App.tsx`; updated `curatedGallery.ts`, `PortfolioPage.tsx`, and `HomePage.tsx` keeping Documentations and Soft Copies strictly separate.
- **QA (`docs/PHOTO_QA_REPORT.md`):** High-res visual inspection passed **7/7** covers; `33/33` docs + `18/18` soft copies + `51/51` `dist/gallery/` verified with `0` overlap/missing/orphans; `npx tsc -b --noEmit` exit 0; `npm test` **41/41 passed**; `npm run build` exit 0. Zero P0/P1 defects.

### Multi-Agent Functional Audit & Production Readiness (Phases 1–5)
- **P0 Fix (`.env.local`):** Corrected 1-character truncated `VITE_SUPABASE_ANON_KEY` (verified live `GET /rest/v1/portfolio_events` switched from `401` to `200 []`).
- **Booking & Supabase:** Updated `src/lib/supabase.ts` (`persistSession: false`), `useBookingForm.ts` (top-of-`onSubmit` `inFlightRef` guard closing the async double-Enter race, `Asia/Manila` date parity, aligned bounds, `DefaultValues`), `bookingService.ts` (idempotent `referenceCode`, `401`/`403`/`429`/`200-false` handling, `404`/network-only fallback, `23505` retry), deployed `submit-booking-inquiry` **v3** (true 32 KB byte cap, strict CORS `403`, 5 s Resend timeout, missing-secret warnings), and applied migration `202612280003_private_is_admin_and_rls_date_check.sql` (`get_advisors(type="security")` → `0` lints).
- **Portfolio Resilience:** Added `fetchPortfolioEventBySlug`, `AbortController`, `usePortfolioEvent`, `GalleryImage` `onError` fallback, `?category=` URL state, live-vs-fallback guard, `aria-pressed` filter bar with `aria-live`, `EventDocumentationPage` retryable error state, `HomePage` `limit: 3` & Hero fallback.
- **Tooling & Deployment:** Fixed `npm run typecheck` (`tsc -b --noEmit`), function-based `manualChunks` (`index-*.js` dropped `316.31 kB` → `81.63 kB` / `20.58 kB` gzip; `motion` split cleanly), `vercel.json` CSP/HSTS/`/gallery/*` immutable cache, `ErrorBoundary.tsx`, complete `README.md`, and `docs/SCROLLTELLING_PROPOSAL.md` (proposal only; zero scrollytelling implemented).
- **WCAG 2.1 AA & UX:** Added `--color-border-input` (`>= 3:1` contrast), `44px` mobile touch targets, `Navbar` dismiss-only focus restoration + `inert` + conditional `aria-controls`, `Lightbox` `dvh` sizing + touch swipe + `aria-live` + `onError` fallback, `Reveal` reduced-motion immediate render, `BookPage` `aria-required` + single error summary + success focus + live char counter, route `document.title`s, `<main tabIndex={-1}>`, and Footer `<h2>` headings.
- **QA:** Expanded suite to **4 files / 63 tests** (`docs/QA_REPORT.md`, `docs/PERFORMANCE_SEO_AUDIT.md`); all checks pass.

### Cinematic 6-Act Scrollytelling Homepage (`src/components/story/`, `HomePage.tsx`)
- Implemented isolated 6-act editorial scrollytelling experience using existing `motion/react` (`useScroll`, `useTransform`, `useSpring`, `useReducedMotion`) + CSS `position: sticky` with **zero new dependencies**.
- Added `StoryProgress.tsx` (`scaleX` hairline gold reading bar), `OpeningHeroAct.tsx` (Act 01 parallax hero + dissolving scroll cue + print-specimen fallback), `ExperienceAct.tsx` (Act 02 desktop pinned `lg:min-h-[260svh]` 4-stage crossfade story / mobile natural vertical stack using real `5:4` Documentation photos), `PrintsAct.tsx` (Act 03 sticky left `1×4`/`2×6` `PrintStripDiagram` rail + staggered parallax `FEATURED_SOFT_COPIES` opening `Lightbox`), `MemoriesAct.tsx` (Act 04 hairline rule draw + dynamic `usePortfolio` 3-column uniform `5:4` covers), `StudioServicesAct.tsx` (Act 05 real print-proof visual + 3 hairline service pillars), and `InvitationAct.tsx` (Act 06 expanding rule + booking CTA).
- Added `tests/home-scrollytelling.test.tsx` (`10` tests covering all 6 acts, desktop sticky mode, Hero fallback, Soft Copy Lightbox, dynamic portfolio/error states, and `prefers-reduced-motion`).
- **Verification:** `npm run typecheck` exit 0; `npm test` **5/5 files, 73/73 passed** (`5.63s`); `npm run build` exit 0 (`3.90s`; `index-*.js` `95.88 kB` / `23.17 kB` gzip; `motion-*.js` `138.94 kB` / `45.99 kB` gzip).

### Cinematic Memory Orbit Homepage Hero (`MemoryOrbit.tsx`, `OpeningHeroAct.tsx`)
- Replaced the single static featured hero photobooth strip with **Cinematic Memory Orbit** (`src/components/story/MemoryOrbit.tsx`) integrated into `OpeningHeroAct.tsx` and exported from `src/components/story/index.ts` (**zero new dependencies**).
- Uses 6 verified authentic EMPress photobooth strips (`uc-tourism-navy-gala-solo-hero`, `debut-shanen-gown-portrait-strip`, `shs-crimson-player-squad-strip`, `pice-cup-colorful-wigs-quartet`, `psych-black-gown-ribbon-strip`, `kff-homecoming-white-group-strip`) linking directly to `/portfolio/:slug` and `/portfolio?category=...`.
- Single `orbitAngle` `MotionValue` + `useAnimationFrame` loop (`delta <= 64ms` clamp, zero per-frame `setState`) with smooth exponential velocity damping (`~58s` desktop / `~65s` tablet / `~72s` mobile, gentle hover glide-slow, keyboard focus pause, stale-ID pruning on breakpoint resize, Pause/Resume toggle using a dynamic action label), GPU-composited CSS 3D `perspective` transforms, responsive `6 / 5 / 4` strips, `prefers-reduced-motion` static stepped layout, and `PrintStripDiagram` fallback when all images fail.
- Updated `tests/home-scrollytelling.test.tsx` (`11` tests) and `tests/routing-navigation.test.tsx` (`16` tests).
- **Verification:** `npm run typecheck` exit 0; `npm test` **5/5 files, 74/74 passed** (`7.78s`); `npm run build` exit 0 (`4.45s`; `index-*.js` `104.43 kB` / `25.40 kB` gzip; `motion-*.js` `139.16 kB` / `46.04 kB` gzip).

### Owner-Confirmed Copy, Print Formats, Contacts & Full 10-Event Showcase
- **Official print formats (zero `2×6` references):** Replaced all `2×6` copy, types, diagrams, booking dropdown options, and metadata with **`2×8` twin sheets cut into two `1×4` strips**, **`4×6` landscape cards**, borderless strips, and custom requests. Rebuilt `PrintStripDiagram.tsx` (`1x4`, `2x8` with dashed cut-line, `4x6`).
- **Parent company & service details:** Clarified **EMPress and Co.** as the parent company launching with **EMPress Photobooth** (`AboutPage.tsx`, `ServicesPage.tsx`, `Footer.tsx`, `ExperienceAct.tsx`). Updated copy for unlimited start-to-end event coverage, QR timelapse & soft copies included in every package, custom strip design with revisions while time permits, and limited curated props available upon request (removed outdated anti-props phrasing).
- **Verified contacts & social booking:** Added `src/config/contact.ts` with `+63 916 734 7200`, Facebook `Empress & co.` (`@empressnco`), Instagram (`@_empressco`), and TikTok (`@_empressco`); exposed them in `Footer.tsx`, `BookPage.tsx` (new *"Or Book via Social Media"* sidebar + confirmation card), `InvitationAct.tsx`, and `index.html` JSON-LD (`telephone` + `sameAs`). Optional `VITE_CONTACT_EMAIL` remains blank unless configured.
- **All 10 major events showcased:** Added `Psychology Enchanted Reverie`, `Talisay City LGBT White Party`, and `KFF Foundation 29th Anniversary` (using existing verified portrait strip WebPs rendered uncropped via `object-contain`) to `CURATED_DOCUMENTATION_EVENTS`, renamed `CSS Akwe — The Society's Grand Affair`, linked all 6 `MemoryOrbit` strips directly to `/portfolio/:slug`, and added a ruled *"More Events Covered"* index in `MemoriesAct.tsx` so all 10 events appear on both `/` and `/portfolio`.
- **Supabase migration:** Applied `202612280004_update_organization_frames_print_format.sql` updating `organization_frames_print_format_check` to `('1x4', '2x8', '4x6', 'custom')` (`get_advisors` security lints: `0`).
- **Verification:** Zero `2×6`/`2x6` matches across `src/`, `tests/`, `index.html`, and `supabase/functions/`; `npm run typecheck` exit 0; `npm test` **5/5 files, 76/76 passed** (`6.10s`); `npm run build` exit 0 (`12.16s`; `index-*.js` `115.19 kB` / `27.25 kB` gzip; `motion-*.js` `139.16 kB` / `46.04 kB` gzip).
