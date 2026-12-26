# EMPress and Co. — QA Verification Report (Phase 4)

**Prepared by:** Agent 5 (QA Engineer / Independent Verifier)  
**Date:** December 26, 2026  
**Scope:** Automated unit/integration tests (`tests/`), TypeScript strict build verification, accessibility & responsive-code audit, security/RLS/secret scan, and brand/content integrity verification across `src/`, `supabase/`, and `index.html`.  
**Strict Ownership Compliance:** Zero production files modified. Only `tests/` and `docs/QA_REPORT.md` were created.

---

## 1. Test Execution Summary

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| **Vitest + RTL Suite** | `npm test` | **PASS** | **4 / 4** test files passed · **35 / 35** tests passed · `0` failed · `0` skipped · `0` stderr warnings (`5.08s`) |
| **TypeScript Build Check** | `npx tsc -b --noEmit` | **PASS** | Exit code `0` · zero type errors across project references |

### Test Files Created
- [`tests/setup.ts`](../tests/setup.ts) — `@testing-library/jest-dom/vitest`, post-test `cleanup()`, scroll-lock reset, `vi.unstubAllEnvs()`, and safe `jsdom` polyfills for `IntersectionObserver`, `ResizeObserver`, `window.matchMedia`, and `window.scrollTo`.
- [`tests/routing-navigation.test.tsx`](../tests/routing-navigation.test.tsx) — **11 tests**
- [`tests/portfolio-lightbox.test.tsx`](../tests/portfolio-lightbox.test.tsx) — **6 tests**
- [`tests/booking-form.test.tsx`](../tests/booking-form.test.tsx) — **8 tests**
- [`tests/services-content.test.tsx`](../tests/services-content.test.tsx) — **10 tests**

---

## 2. Automated Coverage Matrix

| Area | Verified Behaviors | Test File | Status |
| :--- | :--- | :--- | :--- |
| **Routing** | Renders `/`, `/portfolio`, `/services`, `/about`, `/book`; redirects unknown `*` routes to `/` | `routing-navigation.test.tsx` | PASS |
| **Navigation & Shell** | Desktop `Navbar` links & route transitions; `ScrollToTop` invoking `window.scrollTo`; mobile drawer open/close via button and `Escape` + body scroll lock; skip-to-content link targeting `#main-content` | `routing-navigation.test.tsx` | PASS |
| **Footer Integrity** | Displays `Cebu, Philippines` and inquiry link; renders zero fake email, phone, or dead social placeholder links when contact env vars are empty | `routing-navigation.test.tsx` | PASS |
| **Portfolio Filtering** | Renders `All` + all 5 `PORTFOLIO_CATEGORIES` tabs; updates `aria-selected`; refetches with selected category; resets via `View All Categories` | `portfolio-lightbox.test.tsx` | PASS |
| **Portfolio States** | Loading skeleton (`aria-busy="true"`), honest unconfigured/empty state (zero fabricated events/dates/testimonials), error alert + `Try Again` retry | `portfolio-lightbox.test.tsx` | PASS |
| **Lightbox** | Opens from event card, displays title/category/date/caption & counter (`01 / 03`), wraps with `ArrowRight`/`ArrowLeft`, locks scroll, closes on `Escape`, close button, and backdrop click | `portfolio-lightbox.test.tsx` | PASS |
| **Booking Form (9 Fields)** | Renders all 9 fields; blocks empty submit with errors for all 8 required fields; validates `additionalRequirements` max 1500; rejects `expectedGuests` `<= 0`, `> 5000`, and floats; rejects past `eventDate` | `booking-form.test.tsx` | PASS |
| **Booking Submission States** | Valid submit calls `submitBookingInquiry` with numeric `expectedGuests`; renders honest `local-preview` reference ID (`PREVIEW-...`) + no-email notice; renders live `edge-function` confirmation; renders error alert + `Retry`; `Submit Another Inquiry` resets form values | `booking-form.test.tsx` | PASS |
| **No-Payment Integrity** | Asserts zero card/CVV/expiry/billing/payment/GCash/PayPal/Stripe inputs and verifies inquiry-first disclaimer text | `booking-form.test.tsx` | PASS |
| **Services & About Content** | Verifies `1×4` & `2×6` formats, QR timelapse, custom frames, `"Available upon inquiry"`, and zero fabricated prices, awards, founder bios, or testimonials | `services-content.test.tsx` | PASS |
| **Service Layer** | Tests `portfolioService` (unconfigured empty array, Supabase mapping/photo sorting/category filter/`featured` limit, error handling) and `bookingService` (unconfigured `local-preview`, `edge-function` success + payload trim, `400` validation short-circuit, `FunctionsFetchError` fallback direct `INSERT` without `.select()`, fallback error handling) | `services-content.test.tsx` | PASS |

---

## 3. Accessibility, Responsive-Code & Security Review

### Accessibility Notes
- **Strengths:** Semantic landmarks (`header`, `nav`, `main`, `footer`), `skip-to-content` link, `aria-label` on navs/tabs/buttons, `role="dialog" aria-modal="true"` on both `Lightbox` and mobile drawer, `aria-invalid` + `aria-describedby` + `role="alert"` on booking field errors, `role="status"` on booking confirmations, global `:focus-visible` surface-aware tokens (`--color-gold-ink` on light, `--color-gold` on dark), `MotionConfig reducedMotion="user"` + CSS `@media (prefers-reduced-motion: reduce)` safeguard.
- **Gaps Noted:** Mobile drawer lacks `Tab` focus trapping (P2); `PortfolioCard` has two buttons per card targeting the same action and uses `event.title` rather than photo `altText` on the cover thumbnail (P2).

### Responsive & Design-System Compliance Notes
- **Strengths:** Consistent fluid spacing tokens (`--section-py-sm/md/lg`), fluid typography (`clamp`), `text-base` (`16px`) on all form inputs (prevents iOS focus zoom), hover zoom gated behind `@media (hover: hover) and (pointer: fine)`, crisp `2px–4px` radii, zero `backdrop-blur`, zero gradients, zero `transition: all`, and WCAG-verified ink pairings (`--color-gold-ink` on light surfaces, never raw gold text on `#F8FCF7`).
- **Gap Noted:** `index.html` does not yet load `Cormorant Garamond` and `DM Sans` from Google Fonts (P1 — owned by Agent 6).

### Security, RLS & Secret Scan Notes
- **Secret Scan (`src/`, `supabase/`, `index.html`):** **CLEAN.** Zero hardcoded API keys, JWTs, `re_*`, `sb_secret_*`, `sk_live_*`, `pk_live_*`, `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`. `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` appear strictly inside server-side Deno Edge Function env lookups (`supabase/functions/submit-booking-inquiry/index.ts`).
- **Environment Files:** `.env.local` is listed in `.gitignore` and contains only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (verified key names only; no values logged or exposed).
- **RLS & Storage (`supabase/migrations/202612260002_rls_policies.sql`):** **STRONG.** RLS enabled on all 6 tables; least-privilege grants (`revoke all` first); `is_admin()` uses `SECURITY DEFINER` with locked `search_path = ''` and execute revoked from `public`/`anon`; `booking_inquiries` allows `INSERT` only (`status = 'new' and admin_notes is null`) with `SELECT`/`UPDATE`/`DELETE` restricted to admins; `client_galleries`, `organization_frames`, and `admin_profiles` are admin-only in v1; `portfolio-media` bucket restricts writes to admins and sets `10 MB` limit + image MIME allowlist.
- **Edge Function XSS Hygiene:** All user-supplied fields interpolated into the Resend admin notification email HTML are escaped with `escapeHtml()`.
- **Production Hardening Gaps:** Public `submit-booking-inquiry` (`verify_jwt = false`) and direct `anon` `INSERT` lack rate limiting/anti-abuse controls; `ALLOWED_ORIGIN` defaults to `'*'` when unset; server does not reject past `eventDate` values (see Findings below).

---

## 4. Actionable Findings (Sorted by Severity)

### P0 — Critical / Release Blockers
*None identified.*

### P1 — High (Resolve Before Production Launch)

| ID | Finding | File & Location | Reproduction / Evidence | Suggested Owner |
| :--- | :--- | :--- | :--- | :--- |
| **P1-01** | **Missing Google Fonts & SEO meta tags** — `Cormorant Garamond` and `DM Sans` are not loaded in `index.html`, causing fallback fonts; `<meta name="description">`, Open Graph tags, and favicon are also missing. | [`index.html`](../index.html) (lines 1–12) | Open `index.html`: only charset, viewport, and `<title>` exist (see `docs/DESIGN_SYSTEM.md` §3.1). | Agent 6 (Performance & SEO) |
| **P1-02** | **No rate limiting / abuse protection & permissive default CORS on public inquiry submission** — `submit-booking-inquiry` has `verify_jwt = false` and `anon` has direct `INSERT` access on `booking_inquiries`. When `ALLOWED_ORIGIN` is unset, CORS defaults to `'*'`. | [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts) (lines 28–38), [`supabase/config.toml`](../supabase/config.toml) | Inspect `getCorsHeaders()`: `let allowOrigin = '*'`. No IP/session throttle or CAPTCHA/Turnstile check guards the Edge Function or direct `anon` insert fallback. | Agent 4 (Backend Developer) |

### P2 — Medium / Low (Polish, Accessibility & Hardening)

| ID | Finding | File & Location | Reproduction / Evidence | Suggested Owner |
| :--- | :--- | :--- | :--- | :--- |
| **P2-01** | **Mobile navigation drawer lacks `Tab` focus trap** — Opens focus to close button and supports `Escape`, but unlike `Lightbox.tsx`, `Tab`/`Shift+Tab` can leave the modal dialog. | [`src/components/layout/Navbar.tsx`](../src/components/layout/Navbar.tsx) (lines 42–65, 150–170) | Open mobile drawer on `<768px` viewport and press `Tab` repeatedly past `Book Us`. | Agent 3 (Frontend Developer) |
| **P2-02** | **Client `eventDate` schema allows JS date rollover; server lacks past-date check** — Client `new Date('2099-02-31T00:00:00')` rolls over silently to `2099-03-02T16:00:00.000Z` and passes validation. Edge Function checks valid calendar date via `toISOString().slice(0, 10) === value` but does not reject past dates. | [`src/hooks/useBookingForm.ts`](../src/hooks/useBookingForm.ts) (lines 45–55), [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts) (lines 138–140) | Verified via Node: `new Date('2099-02-31T00:00:00')` is valid and `>= today`. Direct POST to Edge Function accepts past ISO dates such as `2020-01-01`. | Agent 3 (client) & Agent 4 (server) |
| **P2-03** | **Minor validation constraint drift across client, Edge Function, and DB** — Client `contactInfo` (`4–160`), `eventLocation` (`max 200`), `additionalRequirements` (`max 1500`), `preferredService` (`min 1`, no max) vs Edge Function/DB `contactInfo` (`3–200`), `eventLocation` (`max 240`), `additionalRequirements` (`max 2000`), `preferredService` (`2–160`). Also `eventType` is omitted from `DEFAULT_VALUES` (unlike `preferredService: ''`). | [`src/hooks/useBookingForm.ts`](../src/hooks/useBookingForm.ts) (lines 28–87), [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts) (lines 126–157), [`supabase/migrations/202612260001_initial_schema.sql`](../supabase/migrations/202612260001_initial_schema.sql) (lines 106–142) | Side-by-side schema review. Normal UI submissions pass cleanly; align limits for single-source consistency. | Agent 3 & Agent 4 |
| **P2-04** | **Duplicate tab stop & generic cover `alt` text on `PortfolioCard`** — Renders two separate buttons calling `onOpen(event.id)` (image frame button + arrow icon button), and cover `<img>` uses `alt={event.title}` instead of the cover photo's descriptive `altText`. | [`src/components/portfolio/PortfolioCard.tsx`](../src/components/portfolio/PortfolioCard.tsx) (lines 25–76) | Tab across a populated portfolio card and inspect the cover `<img>` `alt` attribute. | Agent 3 (Frontend Developer) |
| **P2-05** | **Minor spec drift against `DESIGN_SYSTEM.md` §7.1** — `HomePage` calls `usePortfolio({ featuredOnly: true, limit: 6 })` while the wireframe doc specifies `limit: 3`; the 3-step Booking Rhythm described for `HomePage` lives as a 4-step sidebar on `BookPage`. | [`src/pages/HomePage.tsx`](../src/pages/HomePage.tsx) (line 66), [`docs/DESIGN_SYSTEM.md`](../docs/DESIGN_SYSTEM.md) (§7.1) | Compare `HomePage.tsx` line 66 against `docs/DESIGN_SYSTEM.md` §7.1. | Agent 3 / Agent 2 |
| **P2-06** | **Redundant fallback branch in `bookingService.ts`** — Both `else if (errorName === 'FunctionsFetchError' || errorName === 'FunctionsRelayError')` and `else` set `shouldFallbackToDirectInsert = true`. | [`src/services/bookingService.ts`](../src/services/bookingService.ts) (lines 109–116) | Code inspection; functionally harmless. | Agent 4 (Backend Developer) |
| **P2-07** | **Explicit `rel="noopener noreferrer"` on external social links** — Uses `rel="noreferrer"` (safe in modern browsers, though explicit `noopener noreferrer` and optional `https://` protocol validation for env-provided social URLs is cleaner). | [`src/components/layout/Footer.tsx`](../src/components/layout/Footer.tsx) (lines 128, 139) | Code inspection of `Footer.tsx`. | Agent 3 (Frontend Developer) |

---

## 5. Overall Verdict

**PASS (Conditional on P1 fixes before production launch).**  
All 35 automated tests and TypeScript strict checks pass with zero warnings, zero security leaks, strong Supabase RLS design, and honest content integrity across all 5 routes. Complete **P1-01** (Agent 6 in Phase 5) and configure **P1-02** (`ALLOWED_ORIGIN` + rate limiting/abuse protection) before live public launch.
