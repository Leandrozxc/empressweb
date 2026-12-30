# EMPress and Co. — Performance & SEO Audit

**Updated:** December 28, 2026 (Phase 4 Independent Verification)  
**Verified by:** Agent 5 (QA & Verification Specialist)  
**Build Tooling:** TypeScript `~5.8.3` (`tsc -b`) + Vite `6.4.6` (`vite build`)  
**Domain Status:** Pre-launch — **no custom domain registered yet** (all metadata uses relative paths or commented placeholders).

---

## 1. Deliverables & Current Production Configuration

| File | Current Verified Status |
| :--- | :--- |
| [`index.html`](../index.html) | `lang="en"`, UTF-8, viewport, `theme-color` `#031D3E`, `/favicon.png` (`icon` & `apple-touch-icon`), Google Fonts (`preconnect` + `display=swap` for `Cormorant Garamond` & `DM Sans`), meta description, Open Graph, Twitter Card, JSON-LD `LocalBusiness` (verified facts only), and styled `<noscript>` fallback. |
| [`public/favicon.png`](../public/favicon.png) | Branded PNG favicon (`16,478 B`) linked as both standard icon and `apple-touch-icon` (replaces earlier `favicon.svg`). |
| [`public/robots.txt`](../public/robots.txt) | `248 B` — permits crawling (`Allow: /`) with commented `Sitemap:` placeholder for custom domain launch. |
| [`public/sitemap.xml`](../public/sitemap.xml) | `963 B` — valid XML sitemap covering `/`, `/portfolio`, `/services`, `/about`, and `/book` with commented domain reminder. |
| [`vite.config.ts`](../vite.config.ts) | Function-based `manualChunks` splitting `motion`, `react-vendor`, `supabase`, and `forms` from app code. |
| [`vercel.json`](../vercel.json) | SPA rewrite (`/(.*)` → `/index.html`), CSP, HSTS (`max-age=63072000; includeSubDomains; preload`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, immutable caching for `/assets/*` and `/gallery/*`, and `must-revalidate` for `/index.html`. |

---

## 2. Production Bundle Metrics (Post Function-Based `manualChunks`)

Measured directly from `npm run build` (`tsc -b && vite build`, **`2,138 modules transformed`**, built in **`4.34s`**, exit code **`0`**, **zero chunk-size warnings**):

| Output File | Raw Size | Gzip Size | Bytes | Caching Policy (`vercel.json`) |
| :--- | ---: | ---: | ---: | :--- |
| `dist/index.html` | `5.10 kB` | `1.86 kB` | `5,104` | `public, max-age=0, must-revalidate` |
| `dist/assets/index-C3VRSvEK.css` | `45.88 kB` | `9.33 kB` | `45,879` | `public, max-age=31536000, immutable` |
| `dist/assets/react-vendor-BIV8IB76.js` | `263.98 kB` | `83.82 kB` | `263,978` | `public, max-age=31536000, immutable` |
| `dist/assets/supabase-gggzLGR4.js` | `232.82 kB` | `60.88 kB` | `232,818` | `public, max-age=31536000, immutable` |
| `dist/assets/motion-DiuvDdph.js` | `129.31 kB` | `42.51 kB` | `129,310` | `public, max-age=31536000, immutable` |
| `dist/assets/forms-oH65BM9l.js` | `94.67 kB` | `26.78 kB` | `94,669` | `public, max-age=31536000, immutable` |
| `dist/assets/index-CdD97N-R.js` | `81.63 kB` | `20.58 kB` | `81,630` | `public, max-age=31536000, immutable` |
| `dist/assets/BookPage-3d1w0vG_.js` *(lazy)* | `21.51 kB` | `6.48 kB` | `21,511` | `public, max-age=31536000, immutable` |
| `dist/assets/PortfolioPage-DthK2RWh.js` *(lazy)* | `9.67 kB` | `3.10 kB` | `9,671` | `public, max-age=31536000, immutable` |
| `dist/assets/ServicesPage-j2vJVHGY.js` *(lazy)* | `8.41 kB` | `2.79 kB` | `8,410` | `public, max-age=31536000, immutable` |
| `dist/assets/EventDocumentationPage-fhVJj_sX.js` *(lazy)* | `7.11 kB` | `2.49 kB` | `7,110` | `public, max-age=31536000, immutable` |
| `dist/assets/AboutPage-DaDdCaY9.js` *(lazy)* | `5.17 kB` | `1.99 kB` | `5,168` | `public, max-age=31536000, immutable` |
| `dist/assets/portfolio-DgtFTBSk.js` | `0.12 kB` | `0.12 kB` | `120` | `public, max-age=31536000, immutable` |
| **Total JS (all 11 chunks)** | **`854.40 kB`** | **`251.54 kB`**\* | **`854,395`** | — |
| **Total Core App (HTML + CSS + all JS)** | **`905.38 kB`** | **`262.73 kB`**\* | **`905,378`** | — |

*\*Sum of individually rounded per-chunk gzip sizes reported by Vite.*

### Bundled & Static Media Assets

| File | Raw Size | Bytes | Caching Policy |
| :--- | ---: | ---: | :--- |
| `dist/assets/hero-featured-DOC2gNDL.webp` | `284.69 kB` | `284,692` | `public, max-age=31536000, immutable` |
| `dist/assets/empress_primary_logo-m26S5PW_.png` | `72.10 kB` | `72,096` | `public, max-age=31536000, immutable` |
| `dist/assets/empress_e_watermark_symbol-B860fwkb.png` | `16.48 kB` | `16,478` | `public, max-age=31536000, immutable` |
| `dist/favicon.png` | `16.48 kB` | `16,478` | Default Vercel edge cache |
| `dist/robots.txt` | `0.25 kB` | `248` | Default Vercel edge cache |
| `dist/sitemap.xml` | `0.96 kB` | `963` | Default Vercel edge cache |

### Before vs After Code-Splitting Comparison
- **Previous monolithic bundle:** single `index-AjjbHnhh.js` (`805.07 kB` raw / `235.30 kB` gzip) with Vite >500 kB chunk warning.
- **Current split build:** **`index-CdD97N-R.js` is `81.63 kB` raw (`20.58 kB` gzip)**; `motion` (`129.31 kB`), `react-vendor` (`263.98 kB`), `supabase` (`232.82 kB`), and `forms` (`94.67 kB`) cache independently for 1 year; all 5 secondary routes (`BookPage`, `PortfolioPage`, `ServicesPage`, `EventDocumentationPage`, `AboutPage`) lazy-load on demand. **Zero chunk-size warnings.**

---

## 3. Font Loading & Media Strategy

- **Google Fonts (`index.html`):**
  - Preconnects to `https://fonts.googleapis.com` and `https://fonts.gstatic.com` (`crossorigin`).
  - Loads `Cormorant Garamond` (`400/500/600` normal, `400/500` italic) and `DM Sans` (`400/500/600`) with `display=swap`.
  - Future optimization: self-host WOFF2 subsets once custom domain hosting is live to eliminate external DNS/TLS handshakes on mobile networks.
- **Images & Media:**
  - Hero featured strip (`hero-featured-DOC2gNDL.webp`, `284.69 kB`) renders with `loading="eager"` and `fetchPriority="high"` and explicit `width`/`height`.
  - Portfolio documentation covers & gallery photos use `GalleryImage` with `loading="lazy"`, `decoding="async"`, explicit aspect-ratio frames (`aspect-[5/4]`, natural print ratios), and automatic `ArchivePlaceholderFrame` fallback on error.
  - Gallery files under `/gallery/*` are served with `Cache-Control: public, max-age=31536000, immutable`.
  - Optional future trim: `hero-featured.webp` (`284.69 kB`) could be re-encoded slightly lower (target `<= 200 kB`) if live mobile LCP testing shows headroom.

---

## 4. Core Web Vitals Posture

| Metric | Target | Current Posture |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | `< 2.5s` | Fast baseline: eager `fetchPriority="high"` hero asset, split JS chunks (`index-*.js` only `20.58 kB` gzip), `display=swap` fonts. Verify on live HTTPS mobile Lighthouse post-launch. |
| **INP** (Interaction to Next Paint) | `< 200ms` | Strong baseline: compositor-only animations (`transform`/`opacity`), `MotionConfig reducedMotion="user"`, `forms` chunk deferred until `/book`. |
| **CLS** (Cumulative Layout Shift) | `< 0.1` | Strong baseline: fixed navbar height token, explicit `width`/`height` and `aspect-*` containers on hero, documentation covers, soft copies, and skeletons. |

---

## 5. SEO, Social Meta & Structured Data Checklist

| Item | Status | Notes |
| :--- | :--- | :--- |
| `<html lang="en">` & UTF-8 | Done | Clean document language and charset |
| `<title>` & dynamic route titles | Done | Root `<title>` is 53 chars; every route page updates `document.title` on mount and restores on unmount |
| `<meta name="description">` | Done | Factual, Cebu-localized summary covering `₱4,000` 5-hour package (`+₱500/hr`, `₱3,500` student & crew-meal options), `2×8` (cut to `1×4`) strips, `4×6` landscape cards, QR soft copies, exclusive timelapse video, and custom layouts |
| `<meta name="robots">` | Done | `index, follow` |
| Favicon (`/favicon.png`) | Done | Standard + `apple-touch-icon` |
| Open Graph / Twitter Card | Done (core) | `og:url`, `og:image`, and `twitter:image` intentionally commented until custom domain & `og-image.jpg` exist |
| JSON-LD `LocalBusiness` | Done | Verified facts only (`Cebu, Philippines`, `empressco@gmail.com`, `+63 916 734 7200`, `sameAs`) — zero fabricated street address, hours, or reviews |
| `<noscript>` fallback | Done | Branded Midnight Navy / Ivory / Gold fallback |
| `public/robots.txt` & `public/sitemap.xml` | Done | Relative/commented placeholders ready for domain prefix |
| Canonical URL | Pending domain | Requires registered custom domain |

---

## 6. Vercel Security, Caching & Supabase Backend Hardening

- **Vercel Headers (`vercel.json`):**
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `Content-Security-Policy`: restricts `default-src`, `script-src`, `style-src` (Google Fonts), `font-src` (`fonts.gstatic.com`), `img-src` (`*.supabase.co`), `connect-src` (`*.supabase.co`, `wss://*.supabase.co`), `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `object-src 'none'`. *(Future hardening note: evaluate removing `'unsafe-inline'` from `script-src` once live deploy is verified.)*
- **Vercel Caching (`vercel.json`):**
  - `/assets/(.*)` → `public, max-age=31536000, immutable`
  - `/gallery/(.*)` → `public, max-age=31536000, immutable`
  - `/index.html` → `public, max-age=0, must-revalidate`
- **Supabase Database & Edge Function:**
  - Migration `202612280003_private_is_admin_and_rls_date_check.sql` moved `is_admin()` into non-exposed `private` schema and added the `Asia/Manila` `event_date` floor to anon `INSERT` RLS (**`0` Supabase Security Advisor warnings**).
  - Edge Function `submit-booking-inquiry` **v3** enforces payload validation, `MAX_BODY_BYTES` (`32 KB`), `REFERENCE_CODE_REGEX`, Manila date check, `RESEND_TIMEOUT_MS` (`5000 ms`), HTML escaping, `23505` retry, and `ALLOWED_ORIGIN` CORS allowlist support.

---

## 7. Custom-Domain & Dashboard-Secrets Launch Checklist

Complete these items once the custom domain is registered and production secrets are provisioned:

- [ ] **1. Custom Domain in Vercel:** Verify apex/`www` canonical HTTPS redirect.
- [ ] **2. Uncomment canonical & social URLs in `index.html`:** `canonical`, `og:url`, `og:image`, `twitter:image`.
- [ ] **3. Upload `public/og-image.jpg` (`1200×630`):** Verify previews on Facebook, LinkedIn, and X debuggers.
- [ ] **4. Enrich JSON-LD `LocalBusiness`:** Add only verified `url`, `telephone`, `email`, `logo`/`image`, public address, and `sameAs` links.
- [ ] **5. Update `public/sitemap.xml` & `public/robots.txt`:** Prepend `https://<domain>` and uncomment `Sitemap:`.
- [ ] **6. Configure Supabase Dashboard Secrets:** Set `ALLOWED_ORIGIN`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL`, and `RESEND_FROM_EMAIL` for Edge Function `submit-booking-inquiry` v3.
- [ ] **7. Enable Anti-Abuse / Rate Limiting:** Wire Cloudflare Turnstile or IP-based throttling into the stubbed hook in `submit-booking-inquiry`.
- [ ] **8. Google Search Console:** Verify ownership, submit `sitemap.xml`, and inspect `/`.
- [ ] **9. Post-Launch Lighthouse Audit:** Verify Mobile & Desktop targets (LCP `< 2.5s`, INP `< 200ms`, CLS `< 0.1`, Accessibility/Best Practices/SEO `>= 95`).
- [ ] **10. Tighten CSP `script-src`:** Test removing `'unsafe-inline'` from `script-src` in `vercel.json` after live deploy.
