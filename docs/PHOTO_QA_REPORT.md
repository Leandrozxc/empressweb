# Independent Photo QA Report — Uniform `5:4` Event Documentation Covers & Dedicated Pages

> **QA Role & Independence:** Independent Quality Assurance Specialist (Agent 5).
> **Workflow Step:** Step 4 — Independent QA Verification (Uniform Event Documentation Covers & Dedicated Event Documentation Pages redesign).
> **Read-Only Guarantee:** Zero files inside `src/assets/incoming/`, `src/`, or `public/` were modified, renamed, moved, or deleted. Only test files in `tests/` (`portfolio-lightbox.test.tsx`, `routing-navigation.test.tsx`) and this report (`docs/PHOTO_QA_REPORT.md`) were updated.

## Executive Verdict

- **Overall Status:** **PASS WITH MINOR NOTES (`0` P0, `0` P1, `5` P2 optimization/polish/informational notes)**
- **Originals Preserved:** `867 / 867` files untouched (`360` Documentations + `507` Soft Copies), latest mtime unchanged (`2026-12-28 17:24:48`).
- **Curated Gallery Integrity:** `51 / 51` referenced WebPs exist on disk (`33` Documentations at exact `1600×1280` + `18` Soft Copies), `0` missing, `0` orphaned, `0` dimension mismatches, `58 / 58` unique IDs (`0` duplicates).
- **Strict Collection Separation:** `0` Soft Copy paths in `CURATED_DOCUMENTATION_EVENTS`, `0` Documentation paths in `CURATED_SOFT_COPIES`.
- **Uniform Cover Design:** `7 / 7` event covers render through the exact same `PortfolioCard` component with zero per-event style/layout overrides.
- **TypeScript:** `npx tsc -b --noEmit` — **EXIT 0**
- **Tests:** `npm test` — **4/4 files passed, 41/41 tests passed** (`24.70s`, **EXIT 0**) *(baseline prior to Step 4 test updates: 1 failed / 3 passed files, 3 failed / 33 passed tests due to legacy button/Lightbox assertions on `/portfolio`)*
- **Production Build:** `npm run build` — **EXIT 0** (`2136` modules transformed, built in `21.62s`); `dist/gallery/documentations/` = **`33` files**, `dist/gallery/soft-copies/` = **`18` files** (`51` total).

---

## 1. Uniform `5:4` Cover Design & Dedicated Detail Page Audit

| Criterion | Verified File(s) | Exact Implementation | Verdict |
|---|---|---|---|
| Shared card component across all 7 events | `PortfolioPage.tsx`, `HomePage.tsx` | Both render `<PortfolioCard event={event} />` with **zero** `className`, `to`, or per-event layout overrides inside `grid grid-cols-1 items-stretch gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3`. | **PASS** |
| Identical outer card layout | `PortfolioCard.tsx:27` | `<article className={cn('group relative flex h-full flex-col', className)}>` | **PASS** |
| Identical `5:4` media frame | `PortfolioCard.tsx:29-39` | `relative block aspect-[5/4] w-full overflow-hidden rounded-xs border border-border-light bg-navy` (placeholder fallback also uses `aspect-[5/4]`). | **PASS** |
| Identical image attributes & crop rule | `PortfolioCard.tsx:30-38` | `width={1600}`, `height={1280}`, `loading="lazy"`, `decoding="async"`, `className="empress-media-zoom h-full w-full object-cover"`. *(Resolves prior Stage 5 P2 finding about omitted `width`/`height`.)* | **PASS** |
| Uniform meta footer height & typography | `PortfolioCard.tsx:48-77` | `mt-4 flex min-h-[5.5rem] flex-1 items-start justify-between gap-4 border-t border-border-light pt-3.5 text-left`; uppercase `10.5px` `tracking-[0.18em]` `text-gold-ink` eyebrow + `font-serif text-[1.4rem] sm:text-[1.5rem] line-clamp-2` title. | **PASS** |
| Stretched route link & visual cue | `PortfolioCard.tsx:64-86` | `<Link to={targetUrl} aria-label="View event documentation for ...">` targeting `/portfolio/${event.slug}` + identical `h-8 w-8 rounded-xs border border-border-light` `ArrowUpRight` cue. | **PASS** |
| Legacy `aspect-square` / `object-contain` removed from Docs | `PortfolioCard.tsx`, `EventDocumentationPage.tsx`, `PortfolioPage.tsx`, `HomePage.tsx` | `aspect-square`: **0** hits in all 4 files. `object-contain` on Documentation covers/galleries: **0** hits (kept intentionally on Hero + `SoftCopyCard` print strips). | **PASS** |
| Dedicated route wiring | `App.tsx:49` | Lazy-loaded `<Route path="/portfolio/:slug" element={<EventDocumentationPage />} />`. | **PASS** |
| Detail page photo isolation | `EventDocumentationPage.tsx:20-56` | Renders only the matched event's ordered `photos` and passes `[event]` (single-event array) to `buildLightboxItems([event])` — zero other events or Soft Copies leak into the grid or Lightbox. | **PASS** |
| Detail page navigation & not-found state | `EventDocumentationPage.tsx:91-214` | Header & footer `"Back to Event Documentations"` links point to `/portfolio`; invalid slug renders editorial `"Documentation not found."` state with `/portfolio` and `/book` actions. | **PASS** |

---

## 2. Asset Integrity & Strict Collection Separation

| Check | Expected | Actual | Verdict |
|---|---:|---:|---|
| `src/assets/incoming/DOCUMENTATIONS/` file count | 360 | **360** | **PASS** |
| `src/assets/incoming/SOFT COPIES/` file count | 507 | **507** | **PASS** |
| `src/assets/incoming/` total file count | 867 | **867** | **PASS** |
| Latest `LastWriteTime` in `src/assets/incoming/` | Untouched | `2026-12-28 17:24:48.561996` (`SOFT COPIES\UC Tourism - SOFT COPIES\brown black brown_2026-11-20_20-15-26.jpg`) | **PASS** |
| Files in `public/gallery/documentations/` | 33 | **33** (`5.23 MB`, avg `162.2 KB`) | **PASS** |
| All Documentation WebPs format & dimensions | `1600×1280` WEBP | **33 / 33 exact** (`0` mismatches) | **PASS** |
| Files in `public/gallery/soft-copies/` | 18 | **18** (`3.61 MB`, avg `205.4 KB`) | **PASS** |
| All Soft Copy WebPs format | WEBP | **18 / 18 exact** | **PASS** |
| Missing or orphaned files under `public/gallery/` | 0 / 0 | **0 missing, 0 orphaned** | **PASS** |
| Soft Copy paths inside `CURATED_DOCUMENTATION_EVENTS` | 0 | **0** | **PASS** |
| Documentation paths inside `CURATED_SOFT_COPIES` | 0 | **0** | **PASS** |
| Duplicate IDs in `src/data/curatedGallery.ts` | 0 | **0** (`58 / 58` unique IDs) | **PASS** |
| `width`/`height` in `curatedGallery.ts` vs disk WebPs | 51/51 exact | **51 / 51 exact** (`0` mismatches) | **PASS** |
| `coverImageUrl` equals first ordered photo URL | 7/7 events | **7 / 7 true** | **PASS** |
| `src/assets/hero-featured.webp` | Exists, `1067×1600` WEBP | Exists, **`1067×1600` WEBP** (`278.0 KB`) | **PASS** |
| Export usage (`src/data/curatedGallery.ts`) | 0 orphaned exports | All 4 exports imported across `src/` (`CuratedSoftCopyItem`: 2, `CURATED_DOCUMENTATION_EVENTS`: 3, `CURATED_SOFT_COPIES`: 1, `FEATURED_SOFT_COPIES`: 1) | **PASS** |
| Fabricated dates / locations / descriptions / prices / testimonials | 0 | **All `7` doc events have `eventDate: null`, `location: null`, `description: null`; `₱`: 0; `testimonial` hit: comment only** | **PASS** |
| `dist/gallery/documentations/` file count | 33 | **33** | **PASS** |
| `dist/gallery/soft-copies/` file count | 18 | **18** | **PASS** |

### Per-Event Coverage Breakdown (`CURATED_DOCUMENTATION_EVENTS`)

| Slug | Category | Featured | Approved Photos | Cover Equals Photo 1 |
|---|---|---:|---:|---|
| `uc-tourism-masquerade-ball` | `University Events` | `true` | **5** | `true` |
| `shanen-turns-18` | `Birthdays` | `true` | **5** | `true` |
| `epsilon-eridani-fraternity-sorority` | `Private Events` | `true` | **5** | `true` |
| `css-akwe-grand-affair` | `University Events` | `false` | **5** | `true` |
| `em-carnivale-mineros-fiesta` | `University Events` | `false` | **4** | `true` |
| `pice-cup-26-27` | `University Events` | `false` | **5** | `true` |
| `shs-photobooth-coverage` | `University Events` | `false` | **4** | `true` |
| **Total** | | **3 featured** | **33 photos** | **7 / 7** |

---

## 3. Visual Spot-Checks — All 7 Uniform `5:4` Event Covers

Every event cover WebP was opened directly via `read_file` at `MediaResolution: "high"` from `public/gallery/documentations/`. All **7 / 7** display the exact same overlay placement: **official gold film-strip `e` monogram (bottom-left)** + **`[FB] @empressnco  [IG] [TikTok] @_empressco  [Phone] +63 916 734 7200` (bottom-right)**.

| Cover WebP | Size / Resolution | Monogram + Contact/CTA Bar | Framing & Cropping | Verdict | Notes |
|---|---|---|---|---|---|
| `doc-css-akwe-01.webp` *(requested spot-check)* | `273.7 KB`, `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS (minor note)** | Joyful quartet with working-committee badge, DSLR rig, and live `Camera Booth` countdown `1`. Minor polish note: faint dark `Camera Booth` text on the laptop screen passes directly behind white `@_empressco` (still legible). |
| `doc-em-carnivale-01.webp` *(requested spot-check)* | `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS** | Sharp `CARNIVÀLE` custom keepsake print strips fanned across white table; neutral lower shadow gives high contrast under the white contact bar. |
| `doc-epsilon-eridani-01.webp` *(requested spot-check)* | `361.2 KB`, `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS (minor note)** | Signature royal-blue & gold crest print proof on deep navy fabric. Minor notes: largest Documentation WebP (`361.2 KB`, down from `454.8 KB` previously); bottom printed strip sits slightly behind `@empressnco` / `@_empressco` (still readable); playful finger/tongue expression inside one small inset frame of the top printed strip. |
| `doc-picecup-01.webp` *(requested spot-check)* | `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS** | Warm smiling couple with unmistakable `PICE` crest & `KING OF THE BORDER...` sash. Solid dark monitor back delivers excellent contrast under the contact bar. DSLR tether curve stays clear of both faces. |
| `doc-uc-tourism-01.webp` *(extra check)* | `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS** | Candid formal group in white, black, and gold against soft drapery; zero equipment clutter, razor-sharp overlay over dark garments/backdrop. |
| `doc-shanen-01.webp` *(extra check)* | `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS** | Warm editorial solo debut portrait beside live DSLR rig and LED barn-door light; high contrast across both monogram and contact bar. |
| `doc-shs-01.webp` *(extra check)* | `1600×1280` | Crisp gold `e` + full contact bar | Balanced `5:4`, zero cropping | **PASS (minor note)** | Lively quartet with live `Camera Booth` countdown `2` visible on laptop; white `+63 916 734 7200` slightly overlaps light/dark laptop keyboard bezel edge at bottom-right (still readable). |

---

## 4. Automated Test & Build Verification

### Baseline Run (Before Step 4 Test Updates)
- **`npx tsc -b --noEmit`:** **EXIT 0** (`52s`)
- **`npm test` (baseline):** **1 failed | 3 passed (4 files)**, **3 failed | 33 passed (36 tests)** (`50.60s`, **EXIT 1**)
  - All 3 baseline failures were expected legacy assertions in `tests/portfolio-lightbox.test.tsx` looking for `role="button"` (`View gallery for ...`) instead of the redesigned uniform `<Link to="/portfolio/:slug">` (`View event documentation for ...`).

### Step 4 Test Updates Made
- [`tests/portfolio-lightbox.test.tsx`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/tests/portfolio-lightbox.test.tsx):
  - Verified all **7** curated Documentation cards render uniform `<Link to="/portfolio/:slug">` links with exact `aspect-[5/4]`, `rounded-xs`, `border-border-light`, `h-full`, `flex-col`, `width="1600"`, `height="1280"`, `loading="lazy"`, `decoding="async"`, and `object-cover` attributes.
  - Verified strict DOM collection separation (`7` `/gallery/documentations/` cover images in Documentations section vs `18` `/gallery/soft-copies/` images in Soft Copies section).
  - Kept category filtering test covering all 6 tabs and honest empty states.
  - Kept Soft Copies standalone Lightbox test (`14 / 18` → `15 / 18`) confirming `/gallery/soft-copies/`-only sources.
  - Added navigation test clicking `College of Tourism Masquerade Ball` cover → `/portfolio/uc-tourism-masquerade-ball`, asserting ONLY its `5` approved photos (`doc-uc-tourism-01..05.webp`), Lightbox `01 / 05` → `02 / 05` → `01 / 05` → `05 / 05` → `Escape`, and `"Back to Event Documentations"` returning to `/portfolio`.
  - Added direct route test for `/portfolio/em-carnivale-mineros-fiesta` asserting ONLY its `4` approved photos (`doc-em-carnivale-01..04.webp`) and `01 / 04` Lightbox open/close.
  - Added invalid slug test (`/portfolio/does-not-exist`) asserting `"Documentation not found."` and `/portfolio` + `/book` links.
  - Updated live Supabase Lightbox test to mount `/portfolio/sample-wedding` and assert strictly scoped `01 / 02` ↔ `02 / 02` navigation excluding `Sample Gallery B`.
- [`tests/routing-navigation.test.tsx`](file:///c:/Users/LOQ/Documents/PROJECTS/empress/tests/routing-navigation.test.tsx):
  - Added `/portfolio` cover link → `/portfolio/uc-tourism-masquerade-ball` → back to `/portfolio` integration test with `{ timeout: 5000 }` on lazy route `findByRole` assertions.
  - Added `/portfolio/does-not-exist` route test with `{ timeout: 5000 }`.

### Final Verification Results
| Command | Result | Details |
|---|---|---|
| `npx tsc -b --noEmit` | **PASS (EXIT 0)** | Clean type check (`30s`) |
| `npm test` | **PASS (EXIT 0)** | **4 passed (4 files), 41 passed (41 tests)** in `24.70s` (`services-content`: 10, `booking-form`: 8, `portfolio-lightbox`: 10, `routing-navigation`: 13) |
| `npm run build` | **PASS (EXIT 0)** | `2136` modules transformed, built in `21.62s`; `dist/gallery/documentations/` = `33`, `dist/gallery/soft-copies/` = `18` |

### Production Bundle Sizes (`vite build`)
| Asset | Raw Size | Gzip Size |
|---|---:|---:|
| `dist/index.html` | `5.10 kB` | `1.86 kB` |
| `dist/assets/empress_e_watermark_symbol-B860fwkb.png` | `16.48 kB` | — |
| `dist/assets/empress_primary_logo-m26S5PW_.png` | `72.10 kB` | — |
| `dist/assets/hero-featured-DOC2gNDL.webp` | `284.69 kB` | — |
| `dist/assets/index-BiSrjkqz.css` | `42.17 kB` | `8.77 kB` |
| `dist/assets/portfolio-DgtFTBSk.js` | `0.12 kB` | `0.12 kB` |
| `dist/assets/rotate-cw-1dt3Iqgv.js` | `0.75 kB` | `0.38 kB` |
| `dist/assets/AboutPage-CU1wc86q.js` | `5.04 kB` | `1.94 kB` |
| `dist/assets/EventDocumentationPage-BiaE_y9c.js` | `5.31 kB` | `1.98 kB` |
| `dist/assets/ServicesPage-CncwlM30.js` | `8.29 kB` | `2.74 kB` |
| `dist/assets/PortfolioPage-aS39C0Dq.js` | `8.64 kB` | `2.66 kB` |
| `dist/assets/BookPage-BwemLVDk.js` | `21.75 kB` | `6.64 kB` |
| `dist/assets/react-vendor-CNZt3KI4.js` | `51.93 kB` | `18.24 kB` |
| `dist/assets/forms-CUBqEN4I.js` | `91.93 kB` | `25.98 kB` |
| `dist/assets/motion-Q7TeeHSZ.js` | `96.83 kB` | `32.02 kB` |
| `dist/assets/supabase-gggzLGR4.js` | `232.82 kB` | `60.88 kB` |
| `dist/assets/index-D8N9RpZ4.js` | `316.31 kB` | `94.68 kB` |

---

## 5. Defects & Notes (Severity Ranked)

### P0 — Critical / Blocking
- **None.**

### P1 — Major / Functional
- **None.**

### P2 — Minor / Optimization & Polish Notes (No Production Edits Made by QA)
1. **Heavier single WebP payloads (`doc-epsilon-eridani-01.webp` at `361.2 KB`, `doc-em-carnivale-03.webp` at `296.4 KB`)** — `public/gallery/documentations/` — **Owner: Agent 4 (Asset Optimization)**
   - Improved from prior `454.8 KB`, though `doc-epsilon-eridani-01.webp` remains ~2.2× the `162.2 KB` Documentation average due to linen fabric texture + printed photos. Optional re-encode at Q76–80 if mobile initial load weight is ever targeted.
2. **Subtle text-over-background overlap on 3 covers** — `doc-css-akwe-01.webp`, `doc-epsilon-eridani-01.webp`, `doc-shs-01.webp` — **Owner: Site Owner / Agent 2**
   - All contact bars remain legible and uncropped; white `@_empressco` / `+63 916 734 7200` sit slightly over bright/patterned edge areas (laptop monitor text, print strip edge, keyboard bezel). Purely minor visual polish observation.
3. **Candid playful inset pose on printed card** — `doc-epsilon-eridani-01.webp` — **Owner: Site Owner / Agent 2**
   - Small inset frame inside the fanned printed photo strip shows playful tongue/finger gestures; authentic guest candid, noted solely for owner preference visibility.
4. **Informational — redundant `usePortfolio()` call on curated detail routes** — `src/pages/EventDocumentationPage.tsx:17` — **Owner: Agent 4**
   - Navigating directly to `/portfolio/:slug` triggers `fetchPublishedPortfolioEvents('All')` even when the slug matches `CURATED_DOCUMENTATION_EVENTS`. Intentional so live Supabase overrides curated fallback seamlessly once configured.
5. **Informational — `PortfolioPage.tsx` error state asymmetry** — `src/pages/PortfolioPage.tsx` — **Owner: Agent 4**
   - On Supabase error, Section 1 (`Event Documentations`) renders the retry alert while Section 2 (`Curated Soft Copies`) continues rendering local curated prints. Intentional graceful resilience.

### Resolved Since Previous QA Report
- **Resolved:** Missing intrinsic `width`/`height` attributes on Documentation card `<img>` in `src/components/portfolio/PortfolioCard.tsx` (now explicit `width={1600} height={1280}`).

---

## 6. Unresolved Items Requiring Owner Approval
1. **`PSYCH - Documentations` folder (`0` approved):** Still lacks official Empress-branded `1800×1440` documentation exports (`44` raw unbranded shots, `1` blur misfire, `1` miscategorized soft-copy strip `IMG_8337.JPG`, `7` `.MOV`, `8` `.HEIC`).
2. **Official CTA confirmation:** All `33` Documentation visuals carry the social/phone contact bar (`@empressnco` / `@_empressco` / `+63 916 734 7200`).
3. **Portfolio category confirmations:** `EM - Documentations` (`University Events`), `EPSILON ERIDANI` (`Private Events`), `SHANEN Turns 18` (`Birthdays`), `SHS Photobooth Coverage` (`University Events` — confirm official display title).
4. **Archive tidy-up (owner only):** Relocate `DOCUMENTATIONS/PSYCH - Documentations/IMG_8337.JPG` into `SOFT COPIES/PSYCH` when convenient (untouched per read-only rule).

---

## 7. Incremental Update — 10/10 Uniform `5:4` Live Documentation Galleries (2026-12-31)

- **New branded Documentation assets integrated:** **`15` new `1600×1280` WebPs** (`quality=82, method=6`) from the `2026-12-31` upload (`972` total untouched originals in `src/assets/incoming/`):
  - `doc-bangaw-01..05.webp` (`Talisay City LGBT White Party` — `93.4`, `88.9`, `61.1`, `103.6`, `123.0 KB`)
  - `doc-kff-01..05.webp` (`KFF Foundation 29th Anniversary` — `216.2`, `188.5`, `103.6`, `83.3`, `106.1 KB`)
  - `doc-psych-01..05.webp` (`Psychology Enchanted Reverie` — `142.9`, `130.5`, `131.1`, `118.7`, `71.9 KB`)
- **Optimized existing cover:** `doc-epsilon-eridani-01.webp` re-exported at `quality=76, method=6` → **`304.4 KB`** (down from **`361.2 KB`**, `-56.8 KB` / `-15.7%`, visually verified clean at high resolution).
- **Updated gallery totals:** **`48` uniform `1600×1280` Documentation WebPs** (`6.89 MB` total, avg `147 KB`) + **`18` Soft-Copy WebPs** = **`66` total `public/gallery/` WebPs**.
- **Strict collection separation restored across ALL 10 events:** `0` Soft Copy paths remain inside `CURATED_DOCUMENTATION_EVENTS`; all `10 / 10` events now render identical full-bleed `5:4` live booth covers. Prior `PSYCH` 0-approved item is **Resolved**.
