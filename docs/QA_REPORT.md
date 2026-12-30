# EMPress and Co. — QA Verification Report (Phase 4)

**Prepared by:** Agent 5 (Independent QA & Verification Specialist)  
**Date:** December 28, 2026  
**Scope:** Independent verification of Phase 2 & Phase 3 improvements across `src/`, `supabase/`, `index.html`, and `vercel.json`; expanded Vitest + React Testing Library suite (`tests/`); TypeScript strict check; production Vite build verification; security/RLS review; and pre-launch defect reporting.  
**Strict Ownership Compliance:** Zero production files modified in `src/`, `supabase/`, or `vercel.json`. Only `tests/`, `docs/QA_REPORT.md`, and `docs/PERFORMANCE_SEO_AUDIT.md` were edited.

---

## 1. Verification Suite Results

| Check | Command | Exit Code | Verified Result |
| :--- | :--- | :---: | :--- |
| **TypeScript Strict Check** | `npm run typecheck` (`tsc -b --noEmit`) | `0` | **PASS** — zero type errors across project references |
| **Vitest + RTL Suite** | `npm test` (`vitest run`) | `0` | **PASS** — **4 / 4** test files passed · **63 / 63** tests passed · `0` failed · `0` skipped (`5.24s`) |
| **Production Build** | `npm run build` (`tsc -b && vite build`) | `0` | **PASS** — `2,138` modules transformed · built in `4.34s` · **zero chunk-size warnings** (`motion` split to its own `129.31 kB` chunk) |

### Test Files & Counts

| File | Tests | Focus |
| :--- | :---: | :--- |
| [`tests/booking-form.test.tsx`](../tests/booking-form.test.tsx) | **12** | 9-field inquiry form, zero-payment guarantee, client validation, honest preview vs live confirmations, retry flow, synchronous double-submit guard + `aria-busy`, server `fieldErrors` → `aria-describedby`, live character counter, confirmation focus management |
| [`tests/services-content.test.tsx`](../tests/services-content.test.tsx) | **20** | Services/About content integrity, `bookingService` (`local-preview`, `edge-function` with `referenceCode`, `200` `success:false`, `400` JSON & non-JSON, `401` service error, `429` rate limit, `500` no-fallback, `404` fallback reusing `referenceCode`, `FunctionsFetchError` fallback, `23505` collision retry, insert failure), `portfolioService` (`fetchPublishedPortfolioEvents` happy/error/catch, `fetchFeaturedPortfolioEvents` clamping + `portfolio_photos: null`, `fetchPortfolioEventBySlug` happy/not-found/error/pre-abort/mid-flight-abort) |
| [`tests/portfolio-lightbox.test.tsx`](../tests/portfolio-lightbox.test.tsx) | **15** | `PortfolioPage` (`role="group"` / `aria-pressed` filter buttons, `AbortSignal` arg, `?category=` initialization & detail link preservation, live-Supabase empty-category honest empty state, curated collection separation), `EventDocumentationPage` (loading skeleton `aria-busy`, Supabase error alert + Retry reload, cover-only fallback, `?category=` Back link preservation, not-found state), `GalleryImage` (`onError` → `ArchivePlaceholderFrame` + reset on `src` change), `Lightbox` (`Tab`/`Shift+Tab` focus trap, `aria-live="polite"`, `onError` fallback, `'Aug 15, 2026'` formatted date, keyboard nav, close paths) |
| [`tests/routing-navigation.test.tsx`](../tests/routing-navigation.test.tsx) | **16** | All routes (`/`, `/portfolio`, `/portfolio/:slug`, `/services`, `/about`, `/book`, unknown `*` redirect) with `{ timeout: 5000 }` on lazy route assertions, `ScrollToTop`, skip-to-content link, `ErrorBoundary` fallback + Reload/Home controls, `Navbar` mobile drawer `Tab`/`Shift+Tab` focus trap + focus restoration on Escape/close + conditional `aria-controls` + `aria-current="page"` on `/book`, `Footer` `<h2>` headings + unconfigured & populated env vars (`mailto:`, `tel:`, `rel="noopener noreferrer"`) |
| **Total** | **63** | **All passing** |

---

## 2. Phase 2 & Phase 3 Fixes Verified

| Area | Fix Verified | Evidence |
| :--- | :--- | :--- |
| **`PortfolioPage` filter semantics & URL state** | Upgraded from `role="tablist"`/`aria-selected` to `role="group"`/`button`/`aria-pressed`; initializes and updates `?category=` search param; passes `AbortSignal` to `fetchPublishedPortfolioEvents`; preserves honest empty state when live DB has returned events | `portfolio-lightbox.test.tsx` |
| **`EventDocumentationPage` resilience** | Dedicated `fetchPortfolioEventBySlug` hook with loading skeleton (`aria-busy="true"`), Supabase error alert + Retry (`reload`), cover-only fallback (`photos: []`), and `?category=` preservation on Back links | `portfolio-lightbox.test.tsx`, `services-content.test.tsx` |
| **`GalleryImage` & `Lightbox` polish** | `GalleryImage` swaps broken `src` to `ArchivePlaceholderFrame` and resets when `src` changes; `Lightbox` uses shared `formatEventDate` (`Aug 15, 2026`), traps `Tab`/`Shift+Tab`, announces slides via `aria-live="polite"`, and renders error fallback on broken image | `portfolio-lightbox.test.tsx` |
| **`ErrorBoundary`, `Navbar` & `Footer`** | Branded `ErrorBoundary` fallback with Reload & Back to Home; `Navbar` traps drawer focus, restores focus on dismiss, conditionally sets `aria-controls`, sets `aria-current="page"` on `/book`; `Footer` uses `<h2>` headings and `rel="noopener noreferrer"` | `routing-navigation.test.tsx` |
| **`bookingService` strict fallback policy** | Sends client-generated `referenceCode` to `submit-booking-inquiry`; falls back to direct anon `INSERT` (without `.select()`) **only** on `404` / `FunctionsFetchError` / `FunctionsRelayError` (reusing the same `referenceCode`); does **not** fall back on `400`/`401`/`403`/`429`/`500` or `200 { success: false }`; retries direct `INSERT` once on `23505` collision | `services-content.test.tsx` |
| **`BookPage` / `useBookingForm` UX** | Double-submit guard (`aria-busy="true"`, disabled submit button, synchronous `inFlightRef` guard), server `fieldErrors` mapped via `aria-describedby`, live character counter (`0 / 1,500`), focus moved to confirmation card on success | `booking-form.test.tsx` |
| **Database & Security Migration (`202612280003`)** | Moved `is_admin()` to non-exposed `private` schema (`private.is_admin()`), revoked `public`/`anon` execute, recreated all table & storage policies, enforced `event_date >= (now() at time zone 'Asia/Manila')::date` in anon `INSERT` RLS, dropped legacy `public.is_admin()` (**0 Supabase Security Advisor warnings**) | [`supabase/migrations/202612280003_private_is_admin_and_rls_date_check.sql`](../supabase/migrations/202612280003_private_is_admin_and_rls_date_check.sql) |
| **Edge Function v3** | Validates payload, Manila date floor, reference code regex, `MAX_BODY_BYTES` (`32 KB`), CORS origin allowlist (`ALLOWED_ORIGIN`), `RESEND_TIMEOUT_MS` (`5000 ms`), HTML escaping, `23505` retry | [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts) |
| **Build Splitting & Hosting Config** | Function-based `manualChunks` in `vite.config.ts` cleanly splits `motion`, `react-vendor`, `supabase`, and `forms`; `/favicon.png` configured; `vercel.json` sets CSP, HSTS, security headers, and immutable `/gallery/*` + `/assets/*` caching | `npm run build`, [`vite.config.ts`](../vite.config.ts), [`vercel.json`](../vercel.json) |

---

## 3. Defects Found (NOT Patched — Strict Ownership)

### P0 — Critical / Release Blockers
*None identified.*

### P1 — High

| ID | Finding | File & Lines | Root Cause & Reproduction | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- |
| **P1-01** | **Async double-submit race condition (duplicate booking & stuck `Submitting...` state)** | [`src/hooks/useBookingForm.ts`](../src/hooks/useBookingForm.ts#L118-L169) | `inFlightRef.current` is checked inside `handleValidSubmit`, which executes **after** `form.handleSubmit` awaits `zodResolver`'s async `_runSchema()`. Inputs are not disabled while `isSubmitting` is `true`, so a second `submit` event (e.g., pressing `Enter` in a text input while request #1 is pending) queues behind `_runSchema()`. When request #1 resolves and `finally` sets `inFlightRef.current = false`, request #2 enters `handleValidSubmit`, sees `false`, wipes the confirmation card via `setResult(null)`, sets `isSubmitting = true`, and fires a **duplicate `submitBookingInquiry` call**. **Reproduced in Vitest:** `fireEvent.submit(form)` → `await waitFor(aria-busy="true")` → 2nd `fireEvent.submit(form)` → resolve #1 → observed `mockedSubmit` called `2` times and form stuck on `Submitting...` with `status: false`. *(Note: synchronous back-to-back submits before #1 resolves are blocked.)* | Check `if (inFlightRef.current) { e?.preventDefault(); return; }` at the top of `onSubmit` **before** calling `form.handleSubmit(handleValidSubmit)(e)`. Optionally wrap form controls in `<fieldset disabled={isSubmitting}>`. |

### P2 — Medium

| ID | Finding | File & Lines | Root Cause & Impact | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- |
| **P2-01** | **Fallback triggered inside `catch` block of `bookingService.ts`** | [`src/services/bookingService.ts`](../src/services/bookingService.ts#L179-L181) | Any unexpected thrown exception during `supabase.functions.invoke` sets `shouldFallbackToDirectInsert = true`, even if the request could have reached the server. | Narrow fallback inside `catch` strictly to genuine network/fetch errors (`TypeError` / `FunctionsFetchError`) or rely on the explicit `error.name` check. |
| **P2-02** | **Curated fallback still runs on `source === 'supabase'` for unknown slug** | [`src/pages/EventDocumentationPage.tsx`](../src/pages/EventDocumentationPage.tsx#L48-L52) | When `fetchPortfolioEventBySlug` returns `{ event: null, source: 'supabase' }`, `EventDocumentationPage` falls back to `CURATED_DOCUMENTATION_EVENTS`. Intentional while curated local archive is unseeded, but diverges from `PortfolioPage`'s `hasSeenLiveEvents` guard once live DB contains events. | Track whether live DB is populated or remove curated fallback after all events are migrated into Supabase. |
| **P2-03** | **Production CORS & anti-abuse controls pending dashboard setup** | [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts#L38), [`index.ts`](../supabase/functions/submit-booking-inquiry/index.ts#L382-L386) | `ALLOWED_ORIGIN` defaults to `'*'` when unset in Supabase secrets, and the rate-limiting / Turnstile hook is currently commented out pending custom domain launch. | Set `ALLOWED_ORIGIN`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, and `RESEND_FROM_EMAIL` in Supabase dashboard secrets and enable Turnstile or IP throttling before public marketing launch. |

### P3 — Low / Informational

| ID | Finding | File & Lines | Notes |
| :--- | :--- | :--- | :--- |
| **P3-01** | **Client vs server `additionalRequirements` max length drift** | [`src/hooks/useBookingForm.ts`](../src/hooks/useBookingForm.ts#L82-L87), [`supabase/functions/submit-booking-inquiry/index.ts`](../supabase/functions/submit-booking-inquiry/index.ts#L211-L213) | Client enforces `1,500` chars; Edge Function & DB allow `2,000` chars. Safe (server is more permissive), align when convenient. |
| **P3-02** | **CSP `script-src` includes `'unsafe-inline'`** | [`vercel.json`](../vercel.json#L32) | `script-src 'self' 'unsafe-inline'` can be evaluated for tightening to `script-src 'self'` (JSON-LD `<script type="application/ld+json">` is non-executable data) after live Vercel verification. |
| **P3-03** | **Status of previously reported Phase 1 findings** | — | Previously open **P1-01** (fonts/SEO/favicon), **P2-01** (drawer focus trap), **P2-02** (date rollover & server Manila date floor), **P2-04** (`PortfolioCard`), and **P2-07** (`noopener noreferrer`) are **resolved**. |

---

## 4. Phase 4 Production Readiness Checklist

- [x] `npm run typecheck` exits `0`
- [x] `npm test` exits `0` (`4` files, `63 / 63` tests passing)
- [x] `npm run build` exits `0` with clean vendor chunking & zero >500 kB warnings
- [x] Migration `202612280003` applied (`private.is_admin()`, Manila `event_date` RLS floor, `0` Supabase Security Advisor warnings)
- [x] Edge Function `submit-booking-inquiry` v3 deployed with validation, CORS allowlist support, `RESEND_TIMEOUT_MS`, and `23505` retry
- [x] `vercel.json` configured with SPA rewrite, CSP, HSTS, security headers, and immutable caching for `/assets/*` and `/gallery/*`
- [x] `/favicon.png` configured for standard & Apple touch icons
- [x] Error boundaries, image fallbacks, focus traps, `aria-live` announcements, and honest preview/empty states verified
- [ ] **Fix P1-01** (`onSubmit` early `inFlightRef` guard in `src/hooks/useBookingForm.ts`) before launch
- [ ] **Requires Supabase Dashboard Secrets:** `ALLOWED_ORIGIN`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, `RESEND_FROM_EMAIL`
- [ ] **Requires Custom Domain:** Canonical `<link>`, `og:url`, `og:image` / `twitter:image` (`1200×630`), `robots.txt` `Sitemap:`, `sitemap.xml` absolute URLs, Google Search Console submission, Turnstile / rate limiting, live Lighthouse run

---

## 5. Overall Verdict

**CONDITIONAL PASS — Production-ready architecture, 1 real P1 race condition to fix before launch.**  
All 63 automated tests, TypeScript strict checks, and the code-split production build pass with exit code `0`. Resolve **P1-01** (`src/hooks/useBookingForm.ts` `onSubmit` guard) and complete the dashboard secrets / custom-domain checklist prior to public launch.

---

## 6. Post-Audit Update — Phases 2–7 Overhaul Verification (2026-12-30)

- **`npm run typecheck`:** exit `0`
- **`npm test`:** **5 / 5** test files, **83 / 83** tests passed (`7.93s`) — `booking-form` (`16`), `services-content` (`22`), `portfolio-lightbox` (`17`), `home-scrollytelling` (`11`), `routing-navigation` (`17`)
- **`npm run build`:** exit `0` (`12.84s`, zero chunk/CSS warnings; `hero-featured.webp` removed from `dist/assets/`)
- **`2×6` / `2x6` scan:** `0` matches across `src/`, `tests/`, `index.html`, `supabase/functions/`, `README.md`, `src/assets/README.md`, `docs/DESIGN_SYSTEM.md`, `docs/API_DOCUMENTATION.md`, `docs/PERFORMANCE_SEO_AUDIT.md`, and `docs/SCROLLTELLING_PROPOSAL.md`
- **Defects Resolved:**
  - **P1-01 (Fixed & Covered):** `inFlightRef.current` guard runs at the top of `onSubmit` before `form.handleSubmit`, inputs are wrapped in `<fieldset disabled={isSubmitting}>`, and a mid-flight regression test verifies a 2nd submit during `aria-busy="true"` is ignored.
  - **`eventName` 1-char validation mismatch (Fixed & Covered):** Client Zod rejects 1-char values (`""` or `2..160`), matching Edge Function & DB `CHECK`.
  - **Retry idempotency / `23505` duplicates (Fixed & Covered):** `useBookingForm` reuses one `referenceCode` across retries for identical payloads; `bookingService` treats `23505` on network-drop fallback as idempotent success; `submit-booking-inquiry` source checks matching `(reference_code, contact_info, event_date)` before regenerating.
  - **Anti-spam baseline (Local Source Ready):** Honeypot field (`website`) + per-isolate IP rate limiting (`8 req / 10 min`) added to `supabase/functions/submit-booking-inquiry/index.ts` (**ready for v4 deploy; not yet deployed to live Supabase**).
  - **Lightbox & Mobile UX (Fixed & Covered):** Backdrop margin click close, layout-expanding zoom (`w-[170vw] sm:w-[135vw]`), Escape unzoom-before-close, thumbnail dimensions/error fallback/auto-scroll, `ErrorBoundary` `resetKey` recovery, `ExperienceAct` WCAG AA full-opacity labels, `12px` floor, narrow-mobile `PrintStripDiagram` sizing.
- **Not Verified in This Environment:** Live Chrome DevTools visual QA pass (`DevToolsActivePort` not enabled on this host). Manual inspection of desktop (`1440×900`) and mobile (`375×812`) viewports + Supabase `submit-booking-inquiry` v4 deploy remain pending.
- **Official Rate Card & Email Update:** Integrated confirmed `₱4,000` 5-hour package (`+₱500` per extended hour), `₱500` student discount (`₱3,500`), `₱3,500` crew-meal option (explicitly noting `3–5 personnel` depending on availability), and verified studio email `empressco@gmail.com`.
