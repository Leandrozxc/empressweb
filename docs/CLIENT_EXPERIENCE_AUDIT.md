# Phase 1 — Client Experience, Trust & Booking Conversion Audit

**Date:** 2026-12-30  
**Baseline Commit:** `003df7c` (PR #7 merged into `main`, fast-forwarded from `4079b2a`)  
**Scope:** Read-only repository and customer journey audit across 5 lenses: UX & Conversion, Brand & Visual Design, Portfolio & Content, Booking & Backend, and QA & Performance. No application code was modified in this phase.

**Baseline Verification:**
- `npm run typecheck`: exit `0`
- `npm test`: `5/5` test files, `76/76` tests passed
- `npm run build`: exit `0` (`0` CSS warnings)
- `2×6` / `2x6` references in production code (`src/**/*.ts(x)`, `index.html`, `tests/`, `supabase/functions/`): `0` matches

> **Brand Palette Alignment Note:**
> The audit brief referenced *Burgundy* and *Midnight Black*, but both the official logo (`src/assets/empress_primary_logo.png`) and the existing design system (`src/styles/theme.css`, `docs/DESIGN_SYSTEM.md`) use **Midnight Navy (`#031D3E`)**, **Royal Navy (`#042856`)**, **Signature Gold (`#D8AB31`)**, **Champagne Lift (`#E2BB4D`)**, **Antique Gold Ink (`#7C6522`)**, **Soft White (`#F8FCF7`)**, and **Linen Tint (`#EEF3EC`)**. Consistent with preserving the existing visual identity, the recommendation is to retain the Navy / Gold / Soft White palette unless the owner explicitly requests a color shift.

---

## 1. Current Strengths

- **Restrained, Anti-Slop Visual Foundation (`src/styles/theme.css`, `src/styles/globals.css`):** Crisp `2px` (`rounded-xs`) editorial corners, `1px` hairline rules, alternating light/dark architectural surfaces, WCAG-paired gold tokens (`#7C6522` at `5.41:1` on light, `#D8AB31` at `7.84:1` on dark), root `<MotionConfig reducedMotion="user">`, and zero decorative gradients or glassmorphism.
- **100% Authentic Visual Proof (`src/components/story/HeroShowcase.tsx`, `src/data/curatedGallery.ts`):** Real Cebu DSLR event documentation photos and custom print strips render immediately above the fold and across all 10 curated events and 18 soft-copy archive items. Zero stock photography and zero `2×6` references in production code.
- **Strong Core Service & Venue Clarity (`src/pages/ServicesPage.tsx`):** Clearly communicates the 6 studio inclusions (unlimited start-to-end coverage, Canon DSLR + studio LED lighting, backdrops, free custom strip design with revisions, guided shot selection with sleeves, QR soft copies + timelapse), true-proportion `2×8 → 1×4` and `4×6` specimens, and practical venue setup requirements (`2.5m × 2.5m`, `220V`, shaded outdoor area).
- **Mobile-First Booking Layout & Solid DB Security (`src/pages/BookPage.tsx`, `supabase/`):** Places the inquiry form before the sidebar on mobile (`order-1`), provides 1-tap guest count presets and `?type=` URL prefill, enforces `Asia/Manila` date floors across client/Edge Function/RLS, and runs on a healthy Supabase project (`vbsrbddfurjxjbgaanrv`, `0` security advisor lints, `submit-booking-inquiry` v3 active).
- **Clean Architecture & Baseline QA (`src/App.tsx`, `vercel.json`, `tests/`):** Route-level `React.lazy` splitting, strong security headers (`HSTS`, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy`, `CSP`), `ErrorBoundary`, focus traps, and `76/76` passing automated tests.

---

## 2. UX Weaknesses

1. **Booking Process Incomplete & Hidden Below the Form on Mobile (`src/pages/BookPage.tsx:22-43, 148`):** Lists 4 steps instead of the full 5-step customer journey, and `order-2 lg:order-1` pushes the entire process sidebar below the 9-field form on mobile.
2. **Event Gallery Overlap & Thin Event Pages (`src/data/curatedGallery.ts:569-675`, `src/components/portfolio/PortfolioCard.tsx`, `src/pages/PortfolioPage.tsx`, `src/pages/EventDocumentationPage.tsx`):**
   - Events #8–#10 (`Psychology Enchanted Reverie` with 4 strips, `Talisay City LGBT White Party` with **1 strip**, `KFF Foundation 29th Anniversary` with **2 strips**) reuse `/gallery/soft-copies/*.webp` inside `CURATED_DOCUMENTATION_EVENTS`, duplicating 7 strips on `/portfolio` with no badge distinguishing live booth coverage from print-strip archives.
   - `PortfolioCard.tsx` now mixes 3 different cover treatments (full-bleed `5:4`, 2-strip fanned linen mat, 1-strip split linen mat).
   - 10 cards in `lg:grid-cols-3` leave Event #10 orphaned on row 4; 1–2 photo events render sparse grids on `/portfolio/:slug`.
3. **No Cross-Gallery or Prev/Next Event Navigation (`src/pages/EventDocumentationPage.tsx:312-325`):** Detail pages end without prev/next event links and do not cross-link matching `CURATED_SOFT_COPIES` strips for events that have both live docs and custom prints (`UC Tourism`, `Shanen`, `PICE Cup`, `SHS`).
4. **Lightbox Interaction Bugs (`src/components/ui/Lightbox.tsx`):**
   - Backdrop click check (`:244-248`) sits outside the inner flex stage (`:308, 332`), so clicking empty stage margins fails to close the modal.
   - CSS `scale-[1.85] sm:scale-[2]` zoom (`:359-366`) inside `overflow-auto` does not expand layout dimensions, clipping top/left edges out of scroll bounds.
   - Filmstrip thumbnails (`:403-424`) omit `width`/`height`, `onError` fallback, and active-item auto-scroll.
   - Unused `exit` prop on `motion.figure` (`:362`) lacks an enclosing `<AnimatePresence>` around slide swaps.
5. **Visual, Contrast & Narrow-Mobile Polish Defects:**
   - Inactive `StageTextItem` labels in `src/components/story/ExperienceAct.tsx:85-106` drop `text-gold-ink` to `0.74` opacity (~`3.3:1`, below WCAG AA `4.5:1`).
   - `10px`/`11px` micro-text breaks the `12px` floor (`src/components/portfolio/ArchivePlaceholderFrame.tsx:49, 67, 97`, `src/App.tsx:34`, `index.html:103`).
   - `PrintStripDiagram` (`src/components/services/PrintStripDiagram.tsx:100-131`) inside `PrintsAct.tsx:122-135` overflows narrow `320–375px` phones; `HeroShowcase.tsx:483-496` slide pills are only `16px` wide; `Navbar.tsx:121` `gap-6` is tight on `320px` screens.
   - Brand naming drift: `src/components/ui/BrandLogo.tsx:99` fallback renders `EMPress & Co.` instead of `EMPress and Co.`; `src/config/contact.ts:6` renders `Empress & co.` on `BookPage.tsx:197`; `src/assets/empress_primary_logo.png` includes an embedded 5-swatch palette bar that reads faintly at `32px` mobile height.
   - Un-gated hover transforms on touch devices (`HeroShowcase.tsx:397-400`, `PortfolioCard.tsx:58, 76`, `EventDocumentationPage.tsx:237`) and `.animate-pulse` still animating under `prefers-reduced-motion: reduce` (`src/styles/globals.css:109-115`).

---

## 3. Conversion Barriers (Against the 6 Customer Questions)

| Customer Question | Honest Verdict | Current Gaps & Key Files |
|---|---|---|
| **1. What is EMPress and Co.?** | Partial (`5/10`) | Parent brand (`EMPress and Co.`) vs. flagship service (`EMPress Photobooth`) distinction is buried in `AboutPage.tsx:62-72` instead of clear in `OpeningHeroAct.tsx`, `ServicesPage.tsx`, and `Footer.tsx`. |
| **2. What makes them worth hiring?** | Visually strong, commercially under-argued (`7.5/10`) | Hero bullet `"Unlimited Full-Event Prints"` (`OpeningHeroAct.tsx:14`) underplays **start-to-end event coverage** (no 2-hour cutoff). Homepage lacks mid-page conversion CTAs across Acts 02–05 and dumps all 10 events on `/` (`MemoriesAct.tsx:130-221`). |
| **3. What exactly do I get when I book?** | Good baseline, missing boundaries (`6.5/10`) | Missing prints per session, operator count/throughput, design draft lead time, QR album lifespan, and max hours/overtime rules. `PrintsAct.tsx:107-136` omits the `4×6` diagram and any `4×6` featured specimen. `ServicesPage.tsx:41-56` omits Weddings & Private Events despite listing them on `/about` and `/book`. |
| **4. Can I trust them with my event?** | Weak beyond visuals (`5/10`) | Zero real client/organizer testimonials, zero team/founder presence on `/about`, `null` date/venue/description metadata on all 10 events (`curatedGallery.ts`), blank default email (`src/config/contact.ts:24`), sparse corporate proof (2 strips for `KFF`), and `"10+"` phrasing (`OpeningHeroAct.tsx:100`) next to `10 Total Events`. |
| **5. How much should I expect to spend?** | Major gap (`3/10`) | Zero pricing/quotation guidance on `/` and only one vague line on `ServicesPage.tsx:145-150`. No explanation of price drivers, deposit/lock terms, or formal quotation / Official Receipt (OR) availability for schools and corporate planners. |
| **6. How do I check availability & book?** | Functional, misaligned expectations (`6/10`) | **P0 expectation risk:** H1 reads `"Reserve Your Date"` (`BookPage.tsx:135`) and nav reads `"Book Us"` (`Navbar.tsx:167, 179`) without a clear plain-language notice that **submitting an inquiry does not hold or confirm a reservation**. Confirmation card omits submitted details summary; error banner lacks direct Messenger/phone fallbacks; `contactInfo` accepts any 3 chars (`useBookingForm.ts:33-37`); 7 required fields add friction; DM fast-lane does not prompt users what details to include. |

**Overall Audit Baseline Verdict:** First 5-second visual impression is strong (`9/10`), while actual booking conversion readiness is moderate (`6/10`) — warm leads leak primarily among debutante parents (pricing/FAQ/review uncertainty) and corporate/school planners (missing default email, receipt/formal-quote clarity, sparse B2B proof, and team credibility).

---

## 4. Technical & Production Risks

| Severity | Finding | Exact Location |
|---|---|---|
| **High** | **`eventName` 1-char validation bug:** 1-char input passes client Zod (`0..160`), skips blank auto-fill, and fails Edge Function (`400`) and DB `CHECK` (`2..160`). | `src/hooks/useBookingForm.ts:38-41`, `supabase/functions/submit-booking-inquiry/index.ts:182-184`, `supabase/migrations/202612260001_initial_schema.sql:108-110` |
| **High** | **Broken retry idempotency (`23505` duplicates):** Both Edge Function and direct-insert fallback catch `23505` on `reference_code` and generate a *new* code, turning retries after network/relay drops into duplicate DB rows. | `src/services/bookingService.ts:74-75, 214-217`, `supabase/functions/submit-booking-inquiry/index.ts:478-485` |
| **High** | **Zero anti-spam / rate limiting + direct `anon` INSERT bypass:** No honeypot, Turnstile, or rate limiting exists; public `anon` key retains direct PostgREST `INSERT` rights on `booking_inquiries`. | `supabase/migrations/202612260002_rls_policies.sql:40`, `supabase/functions/submit-booking-inquiry/index.ts:393-396` |
| **Medium** | **Email notification & CORS launch footguns:** `ALLOWED_ORIGIN` defaults to `*` (and breaks with `403` if mismatched); owner alert only (no client confirmation email); `RESEND_FROM_EMAIL` defaults to sandbox `onboarding@resend.dev`; direct-insert fallback silently skips email notifications. | `supabase/functions/submit-booking-inquiry/index.ts:36-71, 258-334`, `.env.example` |
| **Medium** | **Bundle, LCP & caching inefficiencies:** `HomePage` eagerly imports `supabase` (`233 kB` raw / `61 kB` gzip) and duplicates `hero-featured.webp` (`285 kB`) alongside `uc-tourism-navy-gala-solo-hero.webp`; missing LCP `<link rel="preload">`; unhashed `/gallery/*` has `immutable` 1-year cache; `script-src` includes `'unsafe-inline'`; `ErrorBoundary` does not reset on route change; `ScrollToTop` does not manage focus. | `src/pages/HomePage.tsx:18-30`, `vercel.json:32, 50-56`, `src/App.tsx:46`, `src/components/layout/ScrollToTop.tsx` |
| **Medium** | **SEO & stale documentation:** `canonical`, `og:url`, `og:image` (`public/og-image.jpg` missing), `twitter:image` (with active `summary_large_image`), and JSON-LD `url`/`logo` are commented out in `index.html`; `public/sitemap.xml` uses relative URLs and omits all 10 `/portfolio/:slug` routes; stale `2×6` and outdated test counts remain in `README.md`, `src/assets/README.md`, and `docs/*`. | `index.html`, `public/sitemap.xml`, `public/robots.txt`, `README.md`, `src/assets/README.md`, `docs/*` |
| **Low** | **Raw `<img>` fallback, test coverage & typecheck scope:** Right split strip in `PortfolioCard.tsx:121-129` omits `GalleryImage` error fallback; `tests/` excluded from `npm run typecheck` (`tsconfig.app.json:24`); gaps for async mid-flight double submit, Lightbox zoom/touch, mobile drawer nav, and route titles/a11y (`vitest-axe`). | `src/components/portfolio/PortfolioCard.tsx:121-129`, `tsconfig.app.json:24`, `tests/` |

### Environment Readiness Matrix

| Layer | Status | Details |
|---|---|---|
| **Works locally** | Verified | Full UI, Zod validation, curated portfolio fallback, `local-preview` submission when Supabase env vars are unset, `76/76` unit tests passing. |
| **Live in Supabase now** (`vbsrbddfurjxjbgaanrv`) | Live & healthy | All 4 migrations applied (`0001`–`0004`), `0` security advisor lints, `submit-booking-inquiry` Edge Function active (v3, `verify_jwt: false`), DB persistence works. |
| **Requires production deployment config** | Action required before launch | Custom domain + `public/og-image.jpg` + absolute `sitemap.xml` / `robots.txt`; Vercel env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, optional `VITE_CONTACT_EMAIL`); Supabase Edge Function secrets (`ALLOWED_ORIGIN`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, verified `RESEND_FROM_EMAIL`); admin `auth.users` + `admin_profiles` row; anti-spam / Turnstile decision & CSP review. |

---

## 5. Content Gaps Requiring Owner Confirmation (Zero Fabrication)

Do **not** invent prices, testimonials, partnerships, statistics, emails, dates, or venues. Items awaiting owner confirmation:

1. **Brand Palette & Logo:** Confirm preserving Midnight Navy / Signature Gold / Soft White, and whether a clean logo SVG/PNG exists without the bottom 5-swatch palette bar.
2. **Pricing & Commercial Terms:** Starting rates / package tiers vs. quote-on-inquiry with *"What Affects Your Quote"* factors; downpayment & payment methods (GCash, bank transfer, cash); formal quotations / Official Receipts (OR) for corporate & university liquidation.
3. **Operational & Package Boundaries:** Start-to-end max hours / overtime rules; prints per session (1 twin `2×8` sheet = two `1×4` strips vs. group reprints); on-site staff count & throughput; design draft lead time; QR digital album lifespan & master host gallery link; confirmed backdrop inventory.
4. **Trust & Portfolio Metadata:** Real, permissioned client/organizer testimonials; real month/year, Cebu venue, and 1-line description for the 10 curated events; official display title for `SHS` and categories for `EM Carnivàle`, `Epsilon Eridani`, `Shanen`, and `SHS`; live booth docs for `PSYCH`, `Talisay`, and `KFF`; `Weddings & Celebrations` photography status; official business email (`VITE_CONTACT_EMAIL`), response hours, and whether `m.me/empressnco` is active; real team/founder note or photo for `/about`.
5. **Production Deployment Details:** Planned production domain (for `canonical`, `sitemap.xml`, `robots.txt`, `ALLOWED_ORIGIN`) and anti-spam preference (Cloudflare Turnstile vs. lightweight honeypot + IP rate limit first).

---

## 6. Proposed Phases 2–7 Roadmap

- **Phase 2 — Trust & Brand Positioning:** Clarify `EMPress and Co.` vs. `EMPress Photobooth` across hero, services, and footer; standardize `BrandLogo` (`and Co.`) and CTA labels (`Check Availability`); refine hero differentiator (`Unlimited Start-to-End Coverage`) and honest event count phrasing; add verified team/testimonial/contact slots once confirmed.  
  *Likely files:* `OpeningHeroAct.tsx`, `AboutPage.tsx`, `Navbar.tsx`, `Footer.tsx`, `BrandLogo.tsx`, `src/config/contact.ts`.
- **Phase 3 — Service & Pricing Clarity:** Add an editorial *"How Quotes & Pricing Work"* section (owner-confirmed terms only), surface `4×6` visually in `PrintsAct.tsx`, add a Buyer FAQ accordion and all 5 occasion types on `ServicesPage.tsx`, and add a mid-page conversion bridge in `StudioServicesAct.tsx`.  
  *Likely files:* `ServicesPage.tsx`, `StudioServicesAct.tsx`, `PrintsAct.tsx`, `PrintStripDiagram.tsx`.
- **Phase 4 — Portfolio Refinement:** Distinguish Live Booth Coverage vs. Print-Strip Archive, resolve the 1-photo `Talisay` page & 10-card desktop orphan, adapt 1–2 photo grids, add Prev/Next event nav + cross-linked matching strips on `EventDocumentationPage.tsx`, fix raw `<img>` in `PortfolioCard.tsx`, trim homepage archive bloat in `MemoriesAct.tsx`, and fix `Lightbox.tsx` backdrop close, zoom pan bounds, and filmstrip thumbnails.  
  *Likely files:* `curatedGallery.ts`, `PortfolioPage.tsx`, `EventDocumentationPage.tsx`, `PortfolioCard.tsx`, `SoftCopyCard.tsx`, `MemoriesAct.tsx`, `Lightbox.tsx`.
- **Phase 5 — Booking Experience & Backend Reliability:** Upgrade to the explicit 5-step process visible above the form on mobile; add plain-language *"Inquiry ≠ Confirmed Reservation"* notices before submit and on confirmation; echo submitted inquiry summary; add Messenger/phone fallbacks + focus/scroll on error; fix `eventName` 1-char mismatch, tighter `contactInfo` validation, and `23505` retry idempotency; add honeypot + rate limiting (and optional Turnstile) in `submit-booking-inquiry`.  
  *Likely files:* `BookPage.tsx`, `useBookingForm.ts`, `bookingService.ts`, `supabase/functions/submit-booking-inquiry/index.ts`, `.env.example`.
- **Phase 6 — Visual Polish, Accessibility & Performance:** Fix `ExperienceAct` WCAG AA contrast, `12px` floor, narrow-mobile `PrintStripDiagram` & `Navbar` spacing, pointer-gated/reduced-motion hover transforms, `.animate-pulse` reduced-motion stop, `HeroShowcase` tap targets + `aria-live` + duplicate `hero-featured.webp` removal, lazy Supabase import on `/`, route-change focus management, and route-resetting `ErrorBoundary`.  
  *Likely files:* `theme.css`, `globals.css`, `motion.ts`, `ExperienceAct.tsx`, `HeroShowcase.tsx`, `ScrollToTop.tsx`, `ErrorBoundary.tsx`, `HomePage.tsx`, `portfolioService.ts`.
- **Phase 7 — Technical QA, SEO, Docs & Final Scorecard:** Expand Vitest coverage, sync stale docs (`README.md`, `src/assets/README.md`, `docs/*`), apply confirmed SEO/domain config (`index.html`, `public/sitemap.xml`, `public/robots.txt`, `vercel.json`), verify across desktop & mobile in a real browser, and produce the honest 10-category final customer scorecard.
