# Brand & Media Assets (`src/assets/`)

Official studio artwork stored in this directory is bundled directly at build time. Do not modify or re-color official logo PNGs.

## Installed & Active Official Logos

- **`src/assets/empress_primary_logo.png`** *(active)* — Primary wide wordmark logo (gold script *empress*, brand color bar, and white *and co.*). Used automatically by `BrandLogo` with `variant="light"` across Midnight Navy surfaces (`Navbar`, `Footer`, mobile drawer).
- **`src/assets/empress_e_watermark_symbol.png`** *(active)* — Standalone gold filmstrip `"e"` emblem. Used by `BrandLogo` when `symbolOnly` is true and featured as the embossed studio mark inside the `HomePage` Hero print-specimen frame (until a hero photo is supplied).

## Optional Drop-In Assets

### Light-Background Logo Variant (`variant="dark"`)

Because the primary logo includes white *"and co."* lettering designed for Midnight Navy, `BrandLogo` with `variant="dark"` keeps an automatic lookup for a dark-ink variant (first match wins in order `.svg`, `.png`, `.webp`):

- `src/assets/empress-logo-dark.svg`
- `src/assets/empress-logo-dark.png`
- `src/assets/empress-logo-dark.webp`

Until supplied, `variant="dark"` renders the editorial typographic **EMPress & Co.** lockup in `Cormorant Garamond`.

### Hero Featured Photography

`HomePage.tsx` checks for a single editorial hero photograph (portrait orientation preferred, `3:4` or `4:5` aspect ratio):

- `src/assets/hero-featured.jpg`
- `src/assets/hero-featured.jpeg`
- `src/assets/hero-featured.png`
- `src/assets/hero-featured.webp`

**Recommended specs:**
- Minimum resolution: `1200 × 1500px` (portrait `4:5` or `3:4`)
- Compressed for web (ideally `< 350 KB` WebP or progressive JPEG)
- Until uploaded, the Hero displays the authentic architectural `1×4` and `2×6` print-strip specimen frame stamped with `empress_e_watermark_symbol.png`.

## Portfolio Event Galleries

Do **not** store event gallery collections inside `src/assets/`. Upload event photographs directly through Supabase Storage (configured for `portfolioService.ts`) so galleries remain editable without rebuilding the website.
