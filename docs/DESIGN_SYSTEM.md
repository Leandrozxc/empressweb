# EMPress and Co. — Digital Design System

**Version:** 1.0 (Phase 1 Foundation)  
**Studio:** EMPress and Co. — Minimalist Premium Photobooth Studio, Cebu, Philippines  
**Owner:** Agent 2 (UI/UX Designer)  
**Implementation Files:** [`src/styles/theme.css`](../src/styles/theme.css) · [`src/styles/globals.css`](../src/styles/globals.css)

---

## 1. Design Philosophy

EMPress and Co. is a print-first, editorial photobooth studio. The website should feel like **opening a linen-bound wedding monograph or stepping inside a quiet architectural gallery**—not a flashy SaaS landing page or an event-rental marketplace.

Five guiding principles govern every screen:
1. **Editorial Restraint:** Generous negative space, calm typographic hierarchy, and crisp `1px` hairline rules carry the layout instead of heavy drop shadows or glowing accents.
2. **Tactile Print Honesty:** Photography sits inside clean, sharp frames (`2px–4px` radius). Where real studio imagery is not yet supplied, honest architectural placeholder frames appear rather than fabricated stock photography or fake client stories.
3. **Midnight Navy & Soft White Duality:** Sections alternate purposefully between **Midnight Navy (`#031D3E`)** (intimate, theatrical evening ambiance) and **Soft White (`#F8FCF7`)** (airy, archival daylight print surface).
4. **Restrained Signature Gold:** Gold (`#D8AB31`) acts like hot-foil stamping on stationary—used sparingly for primary CTAs, active indicators, hairline dividers, and focus cues.
5. **Invisible Craft & Precision:** Crisp press feedback (`scale(0.97)`), surface-aware focus rings, tabular numerals for dates/dimensions, touch-safe hover states, and respectful motion curves make every interaction feel composed.

---

## 2. Color System & WCAG 2.1 Verification

### 2.1 Brand Palette (Non-Negotiable Core)

| Swatch Name | Hex | CSS Token | Tailwind Utility | Primary Role |
| :--- | :--- | :--- | :--- | :--- |
| **Midnight Navy** | `#031D3E` | `--color-navy` | `bg-navy` / `text-navy` | Primary dark backgrounds, primary ink on light, Hero & Footer |
| **Royal Navy** | `#042856` | `--color-navy-royal` | `bg-navy-royal` | Secondary dark surfaces, subtle dark bands, Lightbox framing |
| **Elevated Navy** | `#063063` | `--color-navy-elevated` | `bg-navy-elevated` | Hover/active state for dark interactive elements |
| **Signature Gold** | `#D8AB31` | `--color-gold` | `bg-gold` / `text-gold` | Restrained primary accent, primary CTA fill, dark-surface eyebrows |
| **Champagne Lift** | `#E2BB4D` | `--color-gold-hover` | `hover:bg-gold-hover` | Primary gold button hover state |
| **Burnished Gold** | `#C79B26` | `--color-gold-press` | `active:bg-gold-press` | Primary gold button active/pressed state |
| **Muted Gold** | `#B7A156` | `--color-gold-muted` | `text-gold-muted` / `border-gold-muted` | Hairline borders, decorative rules, dark-surface metadata |
| **Antique Gold Ink** | `#7C6522` | `--color-gold-ink` | `text-gold-ink` | Accessible gold-toned eyebrows, links & focus rings on **light** backgrounds |
| **Soft White** | `#F8FCF7` | `--color-ivory` | `bg-ivory` / `text-ivory` | Primary light editorial background, primary ink on dark |
| **Linen Tint** | `#EEF3EC` | `--color-ivory-alt` | `bg-ivory-alt` | Subtle alternating light band / architectural frame placeholder |

### 2.2 Editorial Ink & Hairline Border Tokens

| Token | Value | Tailwind Utility | Role |
| :--- | :--- | :--- | :--- |
| `--color-ink` | `#031D3E` | `text-ink` | Primary headings & ink on Soft White |
| `--color-ink-secondary` | `#3F4E62` | `text-ink-secondary` | Body prose on Soft White |
| `--color-ink-muted` | `#56657A` | `text-ink-muted` | Captions, metadata, helper text on Soft White |
| `--color-ink-on-dark` | `#F8FCF7` | `text-ink-on-dark` | Primary headings & ink on Navy |
| `--color-ink-on-dark-muted` | `#C9D2DC` | `text-ink-on-dark-muted` | Body prose on Navy |
| `--color-ink-on-dark-subtle` | `#8F9EB2` | `text-ink-on-dark-subtle` | Captions, timestamps, placeholders on Navy |
| `--color-border-light` | `rgba(3, 29, 62, 0.12)` | `border-border-light` | Default hairline rule on Soft White |
| `--color-border-light-strong` | `rgba(3, 29, 62, 0.24)` | `border-border-light-strong` | Input borders, emphasized dividers on light |
| `--color-border-dark` | `rgba(248, 252, 247, 0.14)` | `border-border-dark` | Default hairline rule on Navy |
| `--color-border-dark-gold` | `rgba(183, 161, 86, 0.34)` | `border-border-dark-gold` | Framed editorial borders on dark surfaces |
| `--color-border-gold` | `rgba(216, 171, 49, 0.65)` | `border-border-gold` | Active tabs, selected states, accent rules |

### 2.3 Semantic Status Tokens

| State | Light Surface Token | Ratio on `#F8FCF7` | Dark Surface Token | Ratio on `#031D3E` |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `--color-success-light` (`#245940`) | `7.86:1` (AAA) | `--color-success-dark` (`#8FD1B0`) | `9.54:1` (AAA) |
| **Error** | `--color-error-light` (`#A42D35`) | `6.74:1` (AA) | `--color-error-dark` (`#F2A6AC`) | `8.67:1` (AAA) |
| **Warning** | `--color-warning-light` (`#8A5E14`) | `5.49:1` (AA) | `--color-warning-dark` (`#E5BF5D`) | `9.56:1` (AAA) |

### 2.4 WCAG 2.1 Contrast Verification Matrix

Every foreground/background pairing used in production has been verified mathematically:

| Pairing | Foreground | Background | Ratio | Rating | Allowed Use |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Soft White on Midnight Navy | `#F8FCF7` | `#031D3E` | `16.22:1` | **AAA** | Headlines, body, nav links, footer |
| Soft White on Royal Navy | `#F8FCF7` | `#042856` | `14.04:1` | **AAA** | Secondary dark cards, lightbox |
| Midnight Navy on Soft White | `#031D3E` | `#F8FCF7` | `16.22:1` | **AAA** | Headlines, labels, light buttons |
| Midnight Navy on Linen Tint | `#031D3E` | `#EEF3EC` | `14.94:1` | **AAA** | Placeholder captions, subtle bands |
| Midnight Navy on Signature Gold | `#031D3E` | `#D8AB31` | `7.84:1` | **AAA** | Primary CTA button text |
| Midnight Navy on Champagne Lift | `#031D3E` | `#E2BB4D` | `9.17:1` | **AAA** | Primary CTA hover text |
| Midnight Navy on Burnished Gold | `#031D3E` | `#C79B26` | `6.52:1` | **AA** | Primary CTA active/press text |
| Signature Gold on Midnight Navy | `#D8AB31` | `#031D3E` | `7.84:1` | **AAA** | Dark eyebrows, active nav, icons |
| Signature Gold on Royal Navy | `#D8AB31` | `#042856` | `6.78:1` | **AA** | Dark-band accents, links |
| Muted Gold on Midnight Navy | `#B7A156` | `#031D3E` | `6.60:1` | **AA** | Dark-surface metadata & dates |
| Muted Gold on Royal Navy | `#B7A156` | `#042856` | `5.71:1` | **AA** | Dark-surface secondary labels |
| Navy Muted Ink on Midnight Navy | `#C9D2DC` | `#031D3E` | `11.00:1` | **AAA** | Dark-surface body copy |
| Navy Subtle Ink on Midnight Navy | `#8F9EB2` | `#031D3E` | `6.17:1` | **AA** | Footer copyright, form hints |
| Slate Ink on Soft White | `#3F4E62` | `#F8FCF7` | `8.18:1` | **AAA** | Light-surface body prose |
| Secondary Ink on Soft White | `#56657A` | `#F8FCF7` | `5.73:1` | **AA** | Light-surface metadata & hints |
| Secondary Ink on Linen Tint | `#56657A` | `#EEF3EC` | `5.28:1` | **AA** | Light-band subtle metadata |
| Antique Gold Ink on Soft White | `#7C6522` | `#F8FCF7` | `5.41:1` | **AA** | Light-surface gold eyebrows & links |
| Antique Gold Ink on Linen Tint | `#7C6522` | `#EEF3EC` | `4.99:1` | **AA** | Light-band eyebrows |
| ~~Muted Gold on Soft White~~ | `#B7A156` | `#F8FCF7` | `2.46:1` | **FAIL** | **Borders/decorative lines ONLY** — never text |
| ~~Signature Gold on Soft White~~ | `#D8AB31` | `#F8FCF7` | `2.07:1` | **FAIL** | **Never use as text on light surfaces** |

---

## 3. Typography System

### 3.1 Font Pairing & Weights

- **Display & Editorial Headlines:** `Cormorant Garamond` (`--font-serif`)
  - Weights loaded: `400` (Regular), `500` (Medium), plus `400 Italic`.
  - **Signature Pattern:** Use `<em>` in `Cormorant Garamond Italic` for **1–3 key words** inside a headline (e.g., `Timeless` *`prints`*, `crafted for` *`celebrations.`*). Never italicize an entire paragraph or more than half a headline.
- **Body, UI, Navigation & Metadata:** `DM Sans` (`--font-sans`)
  - Weights loaded: `400` (Regular), `500` (Medium), `600` (SemiBold).
  - Use `editorial-nums` (`tabular-nums lining-nums`) for print dimensions (`1×4`, `2×8`, `4×6`), dates, guest counts, booking reference IDs, and step counters (`01`, `02`, `03`).

**Active Google Fonts link (`index.html`):**
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

### 3.2 Fluid Editorial Type Scale

| Role | Utility / Token | Font | Fluid Size (`clamp`) | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display (Hero)** | `text-display` | Cormorant Garamond | `clamp(2.75rem, 6.2vw, 5.25rem)` (44–84px) | `1.03` | `-0.02em` | `400` |
| **H1 (Page Title)** | `text-h1` | Cormorant Garamond | `clamp(2.25rem, 4.4vw, 3.75rem)` (36–60px) | `1.08` | `-0.015em` | `400` |
| **H2 (Section)** | `text-h2` | Cormorant Garamond | `clamp(1.875rem, 3.2vw, 2.875rem)` (30–46px) | `1.14` | `-0.012em` | `400` |
| **H3 (Card/Block)** | `text-h3` | Cormorant Garamond | `clamp(1.375rem, 2vw, 1.875rem)` (22–30px) | `1.24` | `-0.008em` | `400–500` |
| **Lead / Intro** | `text-lead` | DM Sans | `clamp(1.0625rem, 1.25vw, 1.1875rem)` (17–19px) | `1.65` | `0` | `400` |
| **Body** | `text-base` | DM Sans | `1rem` (16px) | `1.65` | `0` | `400` |
| **UI / Nav / Button** | `text-sm` | DM Sans | `0.875rem` (14px) | `1.25` | `0.02–0.06em` | `500` |
| **Caption / Meta** | `text-xs` | DM Sans | `0.75rem` (12px) | `1.45` | `0.03em` | `400–500` |
| **Eyebrow** | `text-eyebrow` | DM Sans | `0.75rem` (12px, uppercase) | `1.2` | `0.18em` | `500` |

### 3.3 Typographic Rules
- **Measure:** Cap reading paragraphs at `max-w-[62ch]` (`~55–68` characters per line).
- **Balance:** `h1` and `h2` apply `text-wrap: balance`; body paragraphs apply `text-wrap: pretty`.
- **No uppercase body copy:** Only eyebrows, subtle metadata tags, print dimensions, and button labels (`text-xs tracking-[0.12em] uppercase`) use uppercase.
- **No fake bold:** Never use `font-bold` (`700`) on `Cormorant Garamond` headlines—editorial luxury relies on light/regular weight contrast with italic accents.

---

## 4. Layout, Spacing, Breakpoints & Surface System

### 4.1 Container Widths (matches `Container` contract)

| `size` prop | Max Width | Token | Horizontal Padding | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `'narrow'` | `48rem` (`768px`) | `--container-narrow` | `px-5 sm:px-8` | About narrative, Booking inquiry form, legal/FAQ notes |
| `'default'` | `72rem` (`1152px`) | `--container-default` | `px-5 sm:px-8 lg:px-10` | Standard section headings, Services grid, editorial splits |
| `'wide'` | `82rem` (`1312px`) | `--container-wide` | `px-5 sm:px-8 lg:px-12` | Hero framing, Portfolio galleries, Navbar & Footer |

### 4.2 Vertical Spacing Rhythm

| Helper Class | Token | Fluid Value | Usage |
| :--- | :--- | :--- | :--- |
| `.section-py-sm` | `--section-py-sm` | `clamp(3.5rem, 6vw, 5rem)` | Compact CTA banners, page intro headers, category filter strips |
| `.section-py-md` | `--section-py-md` | `clamp(4.5rem, 8vw, 7rem)` | Standard content bands, Services details, Booking form |
| `.section-py-lg` | `--section-py-lg` | `clamp(5.5rem, 10vw, 8.75rem)` | Signature editorial moments, Home studio manifesto, closing CTA |

### 4.3 Responsive Breakpoints (Tailwind v4 Defaults)

| Breakpoint | Min Width | Layout Shift |
| :--- | :--- | :--- |
| Base | `< 640px` | Single column, mobile drawer menu, `px-5` gutters, compact hero stack |
| `sm` | `640px` | 2-column gallery grids, horizontal action button pairs, `px-8` gutters |
| `md` | `768px` | Full desktop navigation links appear, split intro layouts |
| `lg` | `1024px` | 3-column curated galleries, asymmetrical editorial splits, sticky booking summary column |
| `xl` | `1280px` | Full wide container (`82rem`), maximized breathing room |

### 4.4 Border Radii & Hairline Borders
- **Radii:** Strictly crisp editorial corners:
  - `0px` (`rounded-none`) — full-bleed sections, horizontal rules, lightbox stage, underline inputs
  - `2px` (`rounded-xs`) — buttons, gallery frames, badges, thumbnails, scrollbars
  - `4px` (`rounded-md`) — bordered surface cards, form containers, mobile menu drawer
  - **Never** use `rounded-2xl`, `rounded-3xl`, or pill cards (`rounded-full` is restricted solely to tiny `6px` status dots or icon-only close buttons where circular geometry is functionally clearer).
- **Borders:** Prefer `1px` crisp hairline borders (`border-border-light` on light, `border-border-dark` or `border-border-dark-gold` on dark) over drop shadows.
- **Shadows:** `--shadow-none` by default. `--shadow-print` adds a restrained Navy-tinted lift to physical print mats; `--shadow-lightbox` elevates modal photography inside the Lightbox.

### 4.5 Surface Alternation Rhythm
Avoid stacking two identical surfaces back-to-back without a crisp hairline divider. Alternate intentionally:
- **Midnight Navy (`#031D3E`)** → Hero, Signature Moments, Brand Promise, Closing Inquiry CTA, Footer
- **Royal Navy (`#042856`)** → Sub-bands inside dark sections, Event Card framing on dark, Lightbox backdrop
- **Soft White (`#F8FCF7`)** → Featured Work, Editorial Intro, Services Overview, Booking Inquiry Canvas
- **Linen Tint (`#EEF3EC`)** → Subtle framed strips, print format spec panels, honest empty gallery placeholders

---

## 5. UI Primitive Specifications (`COMPONENT_CONTRACTS.md`)

All components must follow exact props and exports in [`docs/COMPONENT_CONTRACTS.md`](./COMPONENT_CONTRACTS.md).

### 5.1 `BrandLogo`
- **Variants:** `'light'` (Soft White wordmark + Signature/Muted Gold flourish on Navy) · `'dark'` (Midnight Navy wordmark + Antique Gold Ink flourish on Soft White).
- **Asset Strategy:** Renders official logo image from `src/assets/` untouched when supplied. Until supplied, renders an editorial typographic lockup:
  - Primary mark: `EMPress` (Cormorant Garamond `500`, tracking `0.06em`) + *`and Co.`* (Cormorant Garamond Italic `400`, gold accent).
  - Optional subtext (`showSubtext`): `CEBU STUDIO` (`text-[10px] uppercase tracking-[0.28em]` in `DM Sans`).
- **Clear space:** Maintain padding equal to at least the cap height of `E` on all sides. Minimum height `28px` (header), `36px` (footer).

### 5.2 `Button`
All buttons share `.empress-press` (`active:scale-[0.97]`), crisp `rounded-xs` (`2px`), `font-sans font-medium`, subtle uppercase or refined tracking, `inline-flex items-center justify-center gap-2`, `disabled:opacity-50 disabled:cursor-not-allowed`, and an accessible spinner when `isLoading` is true.

| Variant | Surface | Background | Text | Border | Hover |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `'primary'` | Dark or Light | `#D8AB31` | `#031D3E` | `1px solid #D8AB31` | `bg-gold-hover` (`#E2BB4D`) |
| `'secondary'` | Light or Dark | `#031D3E` | `#F8FCF7` | `1px solid #031D3E` | `bg-navy-elevated` (`#063063`) |
| `'outline-light'` | Dark only | `transparent` | `#F8FCF7` | `1px solid rgba(248,252,247,0.35)` | `border-gold text-gold` |
| `'outline-dark'` | Light only | `transparent` | `#031D3E` | `1px solid rgba(3,29,62,0.28)` | `border-navy bg-navy text-ivory` |
| `'ghost'` | Either | `transparent` | Inherits / Accent | `none` (underline-offset hover) | `text-gold` (dark) / `text-gold-ink` (light) |

**Sizes:**
- `'sm'`: `h-9 px-4 text-xs tracking-[0.12em] uppercase`
- `'md'`: `h-11 px-6 text-xs tracking-[0.14em] uppercase`
- `'lg'`: `h-13 px-8 text-[13px] tracking-[0.15em] uppercase`

### 5.3 `Container`
- Maps `size` (`'narrow' | 'default' | 'wide'`) to `max-w-narrow`, `max-w-default`, `max-w-wide`, centered with `mx-auto w-full` and consistent responsive horizontal padding.

### 5.4 `SectionHeading`
- **Eyebrow:** Optional uppercase `text-eyebrow` label with optional `.eyebrow-rule` leading hairline. Uses `text-gold` on `theme="dark"` and `text-gold-ink` on `theme="light"`.
- **Title:** `Cormorant Garamond`, `text-h2` (or `text-h1` when overridden via `className`), supporting inline `<em>` for italic accent words.
- **Description:** Optional `DM Sans` lead/body paragraph capped at `max-w-[58ch]`, `text-ink-on-dark-muted` (dark) or `text-ink-secondary` (light).
- **Alignment:** `'left'` (default editorial) or `'center'` (`mx-auto text-center`, ideal for opening/closing CTA blocks).

### 5.5 `Navbar` (inside `PageShell`)
- Height: `4.75rem` (`--navbar-height`), `sticky top-0 z-40`.
- Surface transition: Over Midnight Navy Hero starts clean/integrated (`bg-navy/95` solid hairline or subtle backdrop—**zero heavy blur glassmorphism**); on scroll displays a solid `bg-navy` (or `bg-ivory` when appropriate) with a crisp `1px` bottom hairline (`border-border-dark` / `border-border-light`).
- Navigation links (`Home`, `Portfolio`, `Services`, `About`) in `DM Sans` `text-xs uppercase tracking-[0.16em]`. Active route indicated by a crisp `1px` gold bottom hairline (`border-gold`).
- Right-aligned CTA: compact `Button variant="primary" size="sm" to="/book"` labeled `Book Us`.
- Mobile (`< md`): Clean Lucide `Menu` / `X` toggle opening a full-height Midnight Navy editorial drawer with generous vertical spacing, hairline row dividers, and a bottom Cebu studio location note.

### 5.6 `Footer` (inside `PageShell`)
- Full-bleed **Midnight Navy (`#031D3E`)** with top `1px` gold-tinted hairline (`border-border-dark-gold`).
- 3-column desktop editorial grid:
  1. `BrandLogo variant="light" showSubtext` + single restrained sentence (`Minimalist photobooth experiences, crafted in Cebu.`)
  2. Studio navigation (`Home`, `Portfolio`, `Services`, `About`, `Book Us`)
  3. Direct inquiries & location (`Cebu, Philippines`, verified contact/social links once supplied — no fabricated phone numbers or fake street addresses)
- Bottom legal bar with `1px` `border-border-dark` top rule, copyright (`© EMPress and Co.`), and subtle metadata in `text-ink-on-dark-subtle`.

### 5.7 `Lightbox`
- Backdrop: Solid high-opacity Midnight Navy (`bg-navy/96`) — **no blurred frosted glass**.
- Framing: Crisp image stage centered inside generous padding, max `90vw × 82vh`, `object-contain`, subtle `--shadow-lightbox`.
- Chrome: Top minimal hairline bar showing event title (`Cormorant Garamond`), category/date metadata (`tabular-nums`), image counter (`02 / 08`), and keyboard-accessible `Close (Esc)` button.
- Navigation: Previous/Next buttons flanking stage (or bottom-pinned on mobile), supporting `ArrowLeft`, `ArrowRight`, `Escape`, and backdrop click to close.
- Accessibility: Traps/restores focus to the triggering thumbnail, locks body scroll while open, `role="dialog" aria-modal="true"`.

### 5.8 `Reveal`
- Purposeful, restrained entrance using `motion/react` with `viewport={{ once: true, amount: 0.15 }}`.
- Default: `y = 14px` (subtle, never bouncy or theatrical), `opacity: 0 → 1`, duration `450ms`, easing `--ease-out` (`[0.23, 1, 0.32, 1]`).
- **Performance rule (`motion` v12):** Prefer `transform: "translateY(14px)"` → `transform: "translateY(0)"` rather than shorthand `y` where possible so animations stay GPU-composited off the main thread during initial page loads.
- Respects `useReducedMotion()`: skips positional offset and uses a clean `200ms` opacity fade only.

### 5.9 Form Fields (Book Us Page)
Minimal editorial underline-or-hairline fields—never chunky rounded SaaS inputs:
- **Label:** `DM Sans`, `text-xs font-medium uppercase tracking-[0.14em] text-ink` (or `text-ink-on-dark` on dark), positioned above the control with `mb-2`. Required indicator uses an asterisk styled in `text-error-light` (`*`).
- **Input / Select / Textarea:** `bg-ivory` (or `bg-transparent`), `1px solid var(--color-border-light-strong)`, `rounded-xs` (`2px`), `min-h-12 px-4 text-base text-ink` (`16px` font size prevents iOS auto-zoom on focus!).
- **Focus:** `border-navy` + accessible `2px` gold focus ring (`--focus-ring-color`).
- **Placeholder:** `text-ink-muted` (never light unreadable gray).
- **Error state:** `border-error-light` hairline + concise inline error message below with `role="alert"` and `text-xs text-error-light`.
- **Success / Local Preview feedback:** Clean editorial confirmation panel with crisp left `2px` accent bar (`border-success-light` for live submission, `border-warning-light` for honest `local-preview` mode notice), displaying the reference ID in `editorial-nums`. Never falsely claim an email was sent in `local-preview` mode.

---

## 6. Motion & Interaction Principles

Distilled for a calm luxury studio (aligned with `emil-design-eng` craft principles):

1. **Purpose Before Polish:** Animate only for feedback (`active:scale-[0.97]`), spatial orientation (Lightbox open/close, mobile drawer), or calm editorial arrival (above-the-fold hero stagger, scroll `Reveal`). Never animate keyboard navigation or repetitive filter clicking excessively.
2. **Custom Curves Only:**
   - Entering/exiting UI & editorial reveals: `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) — starts immediately, lands quietly.
   - Drawers: `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`).
   - On-screen movement / swaps: `--ease-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`).
   - **Never** use `ease-in` on UI interactions.
3. **Timing Discipline:**
   - Button press feedback: `140ms`
   - Hover / color / border swaps: `200ms`
   - Drawer / Lightbox / panel transitions: `260–280ms` (exits faster than enters)
   - Stagger delay between sibling elements: `40–60ms` max (never sluggish)
   - Scroll `Reveal`: `450ms` max
4. **Never From `scale(0)`:** Lightbox media and popovers enter from `scale(0.96)` + `opacity: 0`.
5. **Composite Properties Only:** Animate `transform` and `opacity`. Never write `transition: all`.
6. **Hardware Hover Gate:** Wrap hover scale/zoom effects inside `@media (hover: hover) and (pointer: fine)` (already enforced in `.empress-media-zoom`).
7. **Reduced Motion:** Global CSS safeguard + `useReducedMotion()` in Motion components converts movement into gentle opacity transitions (`<= 200ms`).

---

## 7. Page Wireframe Specifications (All 5 Pages)

### 7.1 Home Page (`/`)
1. **Hero (`bg-navy`, full-bleed `min-h-[84svh]`)**
   - Asymmetric editorial split (text left ~60%, framed portrait print plate right ~40%) on desktop; stacked cleanly on mobile.
   - Eyebrow: `CEBU, PHILIPPINES · PHOTOBOOTH STUDIO`
   - Display headline (`text-display`): `Framing moments in` *`quiet elegance.`*
   - Concise 2-line `DM Sans` intro explaining editorial photobooth prints and digital keepsakes.
   - Action row: Primary gold CTA (`Book Your Event` → `/book`) + `outline-light` (`View Portfolio` → `/portfolio`).
   - Right visual: Crisp framed `3:4` or `2:6`-strip-inspired architectural print plate (honest studio frame placeholder until real photography is dropped in).
2. **Studio Introduction (`bg-ivory`, `.section-py-lg`)**
   - Asymmetric 2-column hairline-divided statement: left eyebrow (`THE STUDIO`) + concise editorial headline; right body paragraph defining EMPress and Co.'s minimalist print philosophy + subtle `text-gold-ink` link to `/about`.
3. **Featured Portfolio Preview (`bg-ivory-alt`, `.section-py-md`)**
   - `SectionHeading`: `Selected` *`moments`* + link `Explore Full Portfolio →`.
   - 3-column curated grid (`aspect-[4/5]` frames) populated from `usePortfolio({ featuredOnly: true, limit: 3 })`.
   - **Empty/Unconfigured State:** Displays 3 honest architectural `Linen Tint` placeholder frames labeled by category (`Weddings & Celebrations`, `Corporate Events`, `Birthdays`) with a calm caption noting studio archives are being curated—never fake client names or fake dates.
4. **Core Offerings Snapshot (`bg-navy`, `.section-py-md`)**
   - Hairline-separated 3-row editorial index (not chunky SaaS cards):
     - `01` — **1×4 Print Strips** (`Signature archival vertical strip format`)
     - `02` — **2×8 Twin Sheet (1×4 Cut)** (`Two matching 1×4 strips printed per session`)
     - `03` — **QR Timelapse & Soft Copies** (`Instant guest downloads & motion keepsakes`)
   - Subtle CTA link to `/services`.
5. **Process / Booking Rhythm (`bg-ivory`, `.section-py-md`)**
   - Minimal 3-step horizontal editorial sequence separated by top `1px` hairlines (`01 Inquire`, `02 Tailor Frame`, `03 Celebrate & Print`).
6. **Closing Inquiry CTA (`bg-navy-royal`, `.section-py-lg`, centered)**
   - Eyebrow: `RESERVE YOUR DATE`
   - Headline: `Let’s frame your next` *`celebration.`*
   - Single primary gold button (`Send an Inquiry` → `/book`) + Cebu availability note.

### 7.2 Portfolio Page (`/portfolio`)
1. **Editorial Page Header (`bg-navy`, `.section-py-sm`)**
   - Eyebrow `CURATED ARCHIVE`, `H1`: `Event` *`portfolio.`* + concise lead line.
2. **Category Filter Bar (`bg-ivory`, sticky hairline bar below Navbar)**
   - Horizontal scrollable tab strip on mobile, crisp inline list on desktop:
     `All` · `Birthdays` · `University Events` · `Corporate Events` · `Weddings & Celebrations` · `Private Events`.
   - Active tab features `text-navy` with crisp `1px` bottom Signature Gold underline (never rounded pill soup).
3. **Gallery Grid (`bg-ivory`, `.section-py-md`)**
   - Responsive grid (`1` col mobile → `2` col `sm` → `3` col `lg`), generous `gap-8 lg:gap-10`.
   - Each event tile: sharp `rounded-xs` `aspect-[4/5]` photograph with subtle pointer-only `.empress-media-zoom`, minimal caption block underneath (`event.title` in `Cormorant Garamond H3`, category + optional ISO date in `tabular-nums`).
   - Clicking an event/photo opens the **`Lightbox`**.
   - **Loading State:** Calm hairline skeleton frames (`bg-ivory-alt`).
   - **Empty / Unconfigured State:** Honest architectural empty state explaining that curated event galleries will appear here as they are published, with a direct link to inquire via `/book`.
4. **Closing CTA strip (`bg-navy`, `.section-py-sm`)** — subtle prompt linking to `/book`.

### 7.3 Services Page (`/services`)
1. **Page Header (`bg-navy`, `.section-py-sm`)**
   - Eyebrow `OFFERINGS & PRINTS`, `H1`: `Thoughtfully crafted` *`keepsakes.`*
2. **Signature Print Formats (`bg-ivory`, `.section-py-md`)**
   - Side-by-side editorial showcase with crisp scaled architectural silhouettes representing actual proportions:
     - **1×4 Print Strip** (with honest proportion illustration, dimensions metadata, description)
     - **2×8 Twin Sheet (cut to two 1×4 strips)** & **4×6 Landscape Card** (photographed specimens, dimensions metadata, description)
   - Rates strictly labeled **`Available upon inquiry`** — zero fabricated prices.
3. **Service Offerings Index (`bg-ivory-alt`, `.section-py-md`)**
   - Hairline-divided editorial rows matching `ServiceOffering` (`title`, `summary`, concise `details` bullets, `rateLabel: "Available upon inquiry"`).
4. **Optional Add-ons & Custom Frames (`bg-navy`, `.section-py-md`)**
   - Clean 2-column dark band detailing `Custom Organization / Event Frames` and `Prints + QR Timelapse & Soft Copies` with honest availability notes (`Confirm during inquiry`).
5. **Booking Note & CTA (`bg-ivory`, `.section-py-md`)**
   - Calm disclaimer clarifying bookings are inquiry-first (no instant checkout), paired with `Request Custom Proposal` (`Button variant="secondary"` → `/book`).

### 7.4 About Page (`/about`)
1. **Page Header (`bg-navy`, `.section-py-sm`)**
   - Eyebrow `OUR STORY`, `H1`: `Minimalist by design,` *`memorable by print.`*
2. **Editorial Narrative (`bg-ivory`, `Container size="narrow"`, `.section-py-lg`)**
   - Single-column print-magazine essay (`max-w-[62ch]`): EMPress and Co.'s purpose in Cebu, why physical print quality and calm aesthetics matter over cluttered novelty booths. Zero invented founder bios or fabricated awards/press mentions.
3. **Studio Principles (`bg-navy`, `.section-py-md`)**
   - 3-column hairline grid (`01 Curated Aesthetic`, `02 Archival Prints`, `03 Effortless Hosting`) — short, grounded copy.
4. **Event Versatility (`bg-ivory`, `.section-py-md`)**
   - Simple ruled list of the 5 event categories (`Birthdays`, `University Events`, `Corporate Events`, `Weddings & Celebrations`, `Private Events`) showing adaptability across Cebu celebrations.
5. **Closing CTA (`bg-navy-royal`, `.section-py-md`)**
   - Warm invitation to connect via `/book`.

### 7.5 Book Us Page (`/book`)
1. **Page Header (`bg-navy`, `.section-py-sm`)**
   - Eyebrow `EVENT INQUIRY`, `H1`: `Reserve your` *`date.`*
   - Clear subline: *Inquiry-first workflow — submitting checks availability; no payment is collected online.*
2. **Inquiry Form Layout (`bg-ivory`, `.section-py-md`)**
   - Desktop asymmetric 2-column layout (`lg:grid-cols-12`):
     - **Left (`lg:col-span-4`, sticky):** Compact editorial brief summarizing what to expect (Response window note, Cebu studio coverage, no automatic confirmation, what happens next as `01 → 02 → 03`).
     - **Right (`lg:col-span-8`):** Crisp hairline-framed inquiry form matching `BookingInquiryInput` verbatim:
       1. `clientName` — Full Name *(required)*
       2. `contactInfo` — Email, Phone, or Messaging Handle *(required)*
       3. `eventName` — Event Name *(required)*
       4. `eventType` — Select from `BOOKING_EVENT_TYPES` *(required)*
       5. `eventDate` — Date picker `YYYY-MM-DD` *(required)*
       6. `eventLocation` — Venue / City in Cebu *(required)*
       7. `expectedGuests` — Number input `tabular-nums` *(required)*
       8. `preferredService` — Select from `PREFERRED_SERVICE_OPTIONS` *(required)*
       9. `additionalRequirements` — Optional textarea (custom frame ideas, setup notes)
     - **Submit Button:** Full-width on mobile, auto-aligned on desktop — `Button variant="primary" size="lg"` labeled `Submit Inquiry` with `isLoading` spinner.
3. **Submission Result Panel**
   - Replaces or crowns the form cleanly on success with `role="status"`:
     - **Live (`supabase` / `edge-function`):** `Success Forest` left hairline rule, reference ID in `editorial-nums`, honest confirmation that the inquiry was logged.
     - **Preview (`local-preview`):** `Warning Ochre` left hairline rule, reference ID `PREVIEW-...`, clear transparent note that backend preview mode is active and no live email was sent.
     - Includes `Submit Another Inquiry` ghost/outline reset action.

---

## 8. Content Integrity & Honest Placeholder Rules

When real EMPress photography or confirmed copy is not yet provided:
- **Architectural Frames:** Use `#EEF3EC` (Linen Tint) on light sections or `#042856` (Royal Navy) on dark sections with a crisp `1px` inner hairline frame (`border-border-light` or `border-border-dark-gold`) and a subtle centered micro-label (`text-xs uppercase tracking-[0.16em]`, maintaining the `12px` readable floor).
- **Never** invent client names, venues, dates, testimonials, reviews, star ratings, follower counts, or unconfirmed package prices.
- **Never** embed random third-party stock event photos that misrepresent EMPress and Co.'s actual output.

---

## 9. Strict "Do / Do Not" Guardrails

| Do | Do Not |
| :--- | :--- |
| Alternate Midnight Navy (`#031D3E`), Soft White (`#F8FCF7`), and Linen Tint (`#EEF3EC`) intentionally | Use pure `#000000` black, harsh `#FFFFFF` everywhere, or random grays/purples |
| Use Signature Gold (`#D8AB31`) sparingly—under ~10% of visible viewport area | Flood entire banners, cards, or backgrounds in saturated gold |
| Use **Antique Gold Ink (`#7C6522`)** for gold-toned text on light backgrounds | Put `#D8AB31` or `#B7A156` text on Soft White `#F8FCF7` (fails WCAG AA) |
| Use crisp `1px` hairline borders and `2px–4px` corner radii | Use heavy drop shadows, neon glows, `rounded-3xl`, or glassmorphism (`backdrop-blur` frosted cards) |
| Use solid or nearly-solid editorial surfaces | Use rainbow, diagonal, or flashy marketing gradients |
| Keep UI motion crisp (`140–280ms`), `scale(0.97)` on press, `prefers-reduced-motion` aware | Use `transition: all`, bouncy springs, `ease-in`, or `scale(0)` entrances |
| Use `Cormorant Garamond` Regular + selective *Italic* emphasis on headlines | Use bold heavy sans headings, all-italic paragraphs, or >2 font families |
| Show honest `"Available upon inquiry"` rates and architectural placeholder frames | Fabricate prices, fake reviews, fake event dates, or stock photography |
| Set form input font size to at least `16px` (`text-base`) | Use `text-sm` (`14px`) on mobile inputs (causes unwanted iOS zoom) |
| Gate hover zooms behind `@media (hover: hover) and (pointer: fine)` | Trigger sticky hover zooms on touch devices |
