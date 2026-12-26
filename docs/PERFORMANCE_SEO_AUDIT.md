# EMPress and Co. — Performance & SEO Audit

**Phase:** 4 (Performance, SEO & Hosting Configuration)  
**Owner:** Agent 6 (Performance & SEO Specialist)  
**Build Tooling:** TypeScript `~5.8.3` (`tsc -b`) + Vite `6.4.6` (`vite build`)  
**Domain Status:** Pre-launch — **no custom domain registered yet** (all metadata uses relative paths or clearly commented placeholders).

---

## 1. Summary of Deliverables Created / Updated

| File | Purpose |
| :--- | :--- |
| [`index.html`](../index.html) | `lang="en"`, UTF-8, viewport, `theme-color` `#031D3E`, favicon link, Google Fonts (`preconnect` + `display=swap` matching [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) §3.1), meta description, Open Graph, Twitter Card, JSON-LD `LocalBusiness` (verified facts only), and styled `<noscript>` fallback. |
| [`public/favicon.svg`](../public/favicon.svg) | Crisp minimalist vector `E` monogram in Signature Gold (`#D8AB31`) on Midnight Navy (`#031D3E`) with subtle gold border. Drawn with pure SVG paths (zero font dependency). |
| [`public/robots.txt`](../public/robots.txt) | Permits crawling (`Allow: /`) with commented `Sitemap:` placeholder to activate once a custom domain is registered. |
| [`public/sitemap.xml`](../public/sitemap.xml) | Valid XML sitemap listing `/`, `/portfolio`, `/services`, `/about`, and `/book` with commented instructions to prepend the registered domain and add `<lastmod>` dates before Search Console submission. |
| [`vercel.json`](../vercel.json) | SPA rewrite (`/(.*)` → `/index.html`), baseline security headers, immutable long-term caching for `/assets/*`, and fresh revalidation for `/index.html`. |
| [`docs/PERFORMANCE_SEO_AUDIT.md`](./PERFORMANCE_SEO_AUDIT.md) | This audit, exact bundle metrics, optimization roadmap, and domain-launch checklist. |

---

## 2. Production Bundle Metrics

Measured directly from `npm run build` (`2129 modules transformed`, built in `8.43s`, exit code `0`):

| Output File | Raw Size | Gzip Size | Bytes | Caching Policy (`vercel.json`) |
| :--- | ---: | ---: | ---: | :--- |
| `dist/index.html` | `4.81 kB` | `1.79 kB` | `4,813` | `public, max-age=0, must-revalidate` |
| `dist/assets/index-BfeICFtt.css` | `39.90 kB` | `8.39 kB` | `39,899` | `public, max-age=31536000, immutable` |
| `dist/assets/index-AjjbHnhh.js` | `805.07 kB` | `235.30 kB` | `805,072` | `public, max-age=31536000, immutable` |
| `dist/favicon.svg` | `0.68 kB` | — | `676` | Default Vercel edge cache |
| `dist/robots.txt` | `0.25 kB` | — | `248` | Default Vercel edge cache |
| `dist/sitemap.xml` | `0.96 kB` | — | `963` | Default Vercel edge cache |
| **Total Core App (HTML + CSS + JS)** | **`849.78 kB`** | **`245.48 kB`** | **`849,784`** | — |

### Build Diagnostic
Vite emitted its standard chunk-size warning:
> `(!) Some chunks are larger than 500 kB after minification.`

**Why it happens:** Currently [`src/App.tsx`](../src/App.tsx) statically imports all 5 route pages (`HomePage`, `PortfolioPage`, `ServicesPage`, `AboutPage`, `BookPage`), and [`vite.config.ts`](../vite.config.ts) has no `manualChunks` configuration. As a result, `react`, `react-dom`, `react-router-dom`, `motion`, `@supabase/supabase-js`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, and all five pages compile into a single `805.07 kB` (`235.30 kB` gzip) JavaScript bundle.

---

## 3. Recommended Code-Splitting Plan (For Agent 1)

Agent 6 does **not** edit `vite.config.ts` or `src/App.tsx` (owned by Agent 1). Below are drop-in recommendations to eliminate the >500 kB chunk warning, improve initial load parse time on mobile CPUs, and maximize long-term HTTP cache hit rates.

### 3.1 Split Stable Vendor Chunks (`vite.config.ts`)
Add `build.rollupOptions.output.manualChunks` so heavy dependencies change independently from page copy and styles:

```ts
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        motion: ['motion'],
        supabase: ['@supabase/supabase-js'],
        forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
      },
    },
  },
},
```

**Benefit:** Returning visitors only re-download the tiny app chunk when copy or UI changes, while `react-vendor`, `motion`, `supabase`, and `forms` remain cached immutably for up to 1 year.

### 3.2 Lazy-Load Non-Home Routes (`src/App.tsx`)
Because `BookPage` pulls in `react-hook-form`, `zod`, and booking submission logic—and `PortfolioPage` pulls in `Lightbox`—lazy-loading secondary routes keeps the initial `/` landing experience lean:

```tsx
import { lazy, Suspense } from 'react';
import { HomePage } from '@/pages/HomePage';

const PortfolioPage = lazy(() =>
  import('@/pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })),
);
const ServicesPage = lazy(() =>
  import('@/pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
);
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const BookPage = lazy(() =>
  import('@/pages/BookPage').then((m) => ({ default: m.BookPage })),
);

// Wrap <Routes> in:
<Suspense
  fallback={
    <div className="min-h-[60vh] bg-navy" aria-label="Loading page" />
  }
>
  <Routes>...</Routes>
</Suspense>
```

> **Optional follow-up:** If `vite-bundle-visualizer` or `rollup-plugin-visualizer` is ever desired during future Admin Dashboard development, run it locally without adding runtime bundle cost.

---

## 4. Font Loading Strategy

Configured in [`index.html`](../index.html) to match [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) §3.1 verbatim:

- **Preconnect hints:**
  - `https://fonts.googleapis.com`
  - `https://fonts.gstatic.com` (`crossorigin`)
- **Families & weights:**
  - `Cormorant Garamond`: `400`, `500`, `600` (normal) and `400`, `500` (italic)
  - `DM Sans`: `400`, `500`, `600` (normal)
- **`display=swap`:** Ensures immediate text visibility using system fallbacks (`Georgia`, `-apple-system`, `Segoe UI`) until web fonts finish downloading, preventing FOIT (Flash of Invisible Text).
- **Future refinement (optional):**
  - Trim unused weights if analytics confirm e.g. `Cormorant Garamond: 600` is rarely used.
  - When custom domain hosting is live, consider self-hosting WOFF2 subsets (`@fontsource-variable/cormorant-garamond` + `@fontsource/dm-sans` or static subsets in `public/fonts/`) to eliminate two third-party DNS/TLS handshakes and improve LCP on slower mobile networks in the Philippines.
  - Note on CLS: `Cormorant Garamond` has a narrower/taller rhythm than `Georgia`; adding subtle `size-adjust` fallback `@font-face` metrics if self-hosting later will make swap shifts virtually invisible.

---

## 5. Image & Media Optimization Recommendations

Currently, the site uses honest architectural placeholder frames (`ArchivePlaceholderFrame`) where real EMPress photography has not yet been uploaded, which keeps initial media transfer near zero. When real studio and event photography is added (via `src/assets/` or Supabase Storage bucket `portfolio-media`), apply these rules:

1. **Already implemented well in `src/components/portfolio/PortfolioCard.tsx`:**
   - `loading="lazy"` and `decoding="async"` on gallery thumbnails.
   - Explicit `aspect-[4/5]` container framing prevents layout shift while images decode.
2. **Recommended when real photography arrives:**
   - **Hero image (when added):** Use `loading="eager"`, `fetchPriority="high"`, and `decoding="async"` on the primary above-the-fold hero photograph so it becomes a fast LCP candidate. Do **not** lazy-load the hero image.
   - **Formats & compression:** Export photographs as **WebP** or **AVIF** (quality `~78–82` for editorial print photography). Target:
     - Gallery thumbnails (`4:5`): `<= 120 kB`, max width `800–960px` (`2x` Retina for ~400px card width).
     - Hero plate: `<= 220 kB`, max width `1400px`.
     - Lightbox full view: `<= 350 kB`, max long edge `1800px`.
   - **Responsive `srcset` / `sizes`:** Provide `480w`, `800w`, and `1200w` variants (or leverage Supabase Storage image transformations if enabled on the Supabase plan).
   - **Lightbox (`src/components/ui/Lightbox.tsx`):** Add `decoding="async"` on the modal `<img>` and consider preloading `currentIndex + 1` in the background for instant next-photo stepping.
   - **Social preview image (`og-image.jpg`):** Prepare a crisp `1200 × 630` JPEG/WebP brand plate (`#031D3E` Midnight Navy canvas, EMPress wordmark, Signature Gold accent rule, optional approved studio photograph) for `og:image` and `twitter:image`.

---

## 6. Core Web Vitals Notes

| Metric | Target | Current Posture & Watch Items |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | `< 2.5s` | Currently text-led hero on solid Midnight Navy (`#031D3E`) — very fast render once JS parses. Main lever to improve mobile LCP is route/vendor code-splitting (§3) and self-hosting or keeping Google Fonts lean (§4). When hero photography is added, mark it `fetchPriority="high"` and preload if critical. |
| **INP** (Interaction to Next Paint) | `< 200ms` | Good baseline: animations stick to `transform`/`opacity`, `MotionConfig reducedMotion="user"` is enabled in `App.tsx`, and solid surfaces avoid expensive backdrop blur compositing. Splitting `forms` & `motion` chunks reduces main-thread JS parse/compile pressure on mid-tier phones. |
| **CLS** (Cumulative Layout Shift) | `< 0.1` | Strong baseline: `aspect-[4/5]` reserves space for gallery cards, `Navbar` has fixed height, and `display=swap` avoids invisible text. Watch for minor webfont metric swap on `Cormorant Garamond` headlines once fonts load, and always preserve explicit `aspect-*` or `width`/`height` on newly added images and official logo assets. |

**Mobile polish check:**
- `<meta name="theme-color" content="#031D3E" />` matches the Midnight Navy hero and browser chrome on mobile Chrome/Safari.
- Design system mandates `16px` (`text-base`) inputs to prevent iOS Safari auto-zoom on focus.

---

## 7. SEO, Social Meta & Structured Data Checklist

| Item | Status | Notes |
| :--- | :--- | :--- |
| `<html lang="en">` & UTF-8 | Done | Clean document language and charset |
| `<title>` | Done | `EMPress and Co. — Minimalist Photobooth Studio in Cebu` (53 chars — ideal SERP length) |
| `<meta name="description">` | Done | Factual, Cebu-localized summary (160 chars) covering 1×4 / 2×6 strips, QR timelapse, soft copies, custom frames |
| `<meta name="robots">` | Done | `index, follow` |
| Favicon (`/favicon.svg`) | Done | Crisp Navy + Gold SVG monogram |
| Open Graph tags | Done (core) | `og:type`, `og:site_name`, `og:locale` (`en_PH`), `og:title`, `og:description`; `og:url` & `og:image` commented until domain & asset are ready |
| Twitter Card tags | Done (core) | `summary_large_image`, `twitter:title`, `twitter:description`; `twitter:image` commented until asset is ready |
| JSON-LD `LocalBusiness` | Done | Verified facts only (`name`, `description`, `addressLocality: Cebu`, `addressCountry: PH`, `areaServed: Cebu, Philippines`) — **no fabricated street address, phone, email, price range, hours, or reviews** |
| `<noscript>` fallback | Done | Styled in Midnight Navy, Soft White & Signature Gold |
| `public/robots.txt` | Done | Allows indexing; commented `Sitemap:` placeholder |
| `public/sitemap.xml` | Done | Valid XML covering all 5 public routes; commented reminder to prepend registered origin |
| Canonical URL | Pending domain | Commented placeholder in `index.html` |
| Route-level dynamic `<title>` / `<meta>` | Recommended | Future enhancement for Agent 1/3 using React 19 native `<title>`/`<meta>` hoisting inside each page component so `/portfolio`, `/services`, `/about`, and `/book` have unique titles & descriptions in client navigation |

---

## 8. Vercel Security & Caching Verification

Configured in [`vercel.json`](../vercel.json):
- **SPA Routing:** Rewrites `/(.*)` → `/index.html` so direct visits and refreshes on `/portfolio`, `/services`, `/about`, and `/book` never 404.
- **Security Headers** (applied to `/(.*)`):
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
- **Caching:**
  - `/assets/(.*)` → `public, max-age=31536000, immutable` (safe because Vite fingerprints all filenames with content hashes)
  - `/index.html` → `public, max-age=0, must-revalidate` (ensures returning visitors immediately receive updated chunk hashes after every deploy)

---

## 9. Custom-Domain Launch Checklist

Complete these steps **only after** the official custom domain is registered, DNS is pointed to Vercel, and studio contact/asset details are confirmed:

- [ ] **1. Register & verify HTTPS domain in Vercel:** Confirm apex domain and `www` redirect cleanly to one canonical host (e.g., apex or `www`).
- [ ] **2. Uncomment canonical & social URLs in `index.html`:**
  - `<link rel="canonical" href="https://<domain>/" />`
  - `<meta property="og:url" content="https://<domain>/" />`
  - `<meta property="og:image" content="https://<domain>/og-image.jpg" />` (plus `width`, `height`, `alt`)
  - `<meta name="twitter:image" content="https://<domain>/og-image.jpg" />`
- [ ] **3. Upload `public/og-image.jpg` (`1200×630`):** Test previews using Facebook Sharing Debugger / LinkedIn Post Inspector / X Card Validator.
- [ ] **4. Enrich JSON-LD `LocalBusiness` in `index.html`:** Add verified `url`, `telephone`, `email`, `logo`/`image`, `streetAddress` (if public), and `sameAs` (official Instagram/Facebook/TikTok URLs) — never fabricate missing fields.
- [ ] **5. Update `public/sitemap.xml`:** Prepend `https://<domain>` to every `<loc>` entry and set accurate `<lastmod>` dates (`YYYY-MM-DD`).
- [ ] **6. Update `public/robots.txt`:** Uncomment `Sitemap: https://<domain>/sitemap.xml`.
- [ ] **7. Update Supabase Edge Function CORS:** Set `ALLOWED_ORIGIN` secret in Supabase to the exact `https://<domain>` origin.
- [ ] **8. Search Console & Indexing:** Verify domain ownership in Google Search Console, submit `sitemap.xml`, and inspect `/` with URL Inspection.
- [ ] **9. Post-launch Lighthouse Audit:** Run Lighthouse (Mobile & Desktop, Incognito) on the live HTTPS deployment to verify LCP `< 2.5s`, INP `< 200ms`, CLS `< 0.1`, Accessibility `>= 95`, Best Practices `>= 95`, and SEO `>= 95`.
- [ ] **10. Optional Security Header Upgrade:** Once HTTPS is permanently active on the custom domain, evaluate adding a tailored `Content-Security-Policy` (allowing `'self'`, Google Fonts, and the exact Supabase project origin) and `Strict-Transport-Security`.
