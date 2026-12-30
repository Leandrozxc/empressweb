# EMPress and Co. — Future Cinematic Scrollytelling Proposal

> **Status:** IMPLEMENTED on `HomePage.tsx` via `src/components/story/*` (using `motion/react` `useScroll` + `useTransform` + CSS `position: sticky`, zero new dependencies).  
> Prepared after the multi-agent functional audit to guide a future milestone once all production readiness items are live and verified with real customer traffic.

---

## 1. Objective & Aesthetic Direction

Introduce a restrained, cinematic, scroll-driven editorial story on the **Home page** that makes visitors feel the craft of EMPress and Co. (minimalist, premium, Cebu-based photobooth studio) while preserving:
- Native scrolling responsiveness and instant usability on mobile devices.
- Strict `prefers-reduced-motion` parity (every act readable as a clean static editorial section).
- Real EMPress photography only (zero stock substitutes, zero decorative bloat).
- Core Web Vitals budget (`LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`).

---

## 2. Recommended Technical Stack (Simplest Path First)

| Tool | Recommendation | Rationale |
| :--- | :--- | :--- |
| **`motion` (`motion/react`)** | **Primary choice (already installed)** | `useScroll`, `useTransform`, and `useReducedMotion` handle opacity, parallax translation, and progress-linked reveals without adding any new package. |
| **GSAP + ScrollTrigger** | **Optional — only if true pinned multi-frame sequences are required** | Defer installing `gsap` until prototyping confirms `position: sticky` + `motion/react` `useScroll` cannot achieve the desired choreography cleanly. Lazy-load exclusively inside the Home scrollytelling section. |
| **Lenis (smooth scroll)** | **Do NOT add by default** | Native scrolling avoids wheel/trackpad lag, preserves iOS Safari rubber-banding and momentum, keeps accessibility/anchor jumps predictable, and avoids extra JS bundle weight. Reconsider only after real-device testing demonstrates a concrete benefit. |

**Recommendation:** Prototype the entire 6-act narrative first using **`motion/react` (`useScroll` + `useTransform`) + CSS `position: sticky`**, adding **zero new runtime dependencies**.

---

## 3. Proposed 6-Act Storytelling Sequence (Home Page)

| Act | Title | Visual & Real Asset Source | Scroll Interaction (Composite-Only) | Reduced-Motion / Mobile Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **Act 1** | **Opening** | Full-bleed Midnight Navy (`#031D3E`) with `src/assets/hero-featured.webp` (or future landscape editorial shot) & restrained headline (*"Every moment, worth keeping."*) | Gentle vertical parallax drift (`translateY: 0 → -28px`) and subtle headline opacity dissolve as visitor scrolls past `100svh`. | Static full-bleed hero, no scroll parallax. |
| **Act 2** | **The Experience** | Curated live-event / BTS documentation shots (`doc-shs-01`, `doc-shanen-01`, `doc-uc-tourism-01`) showing real guests, camera rig, and warm studio lighting | Cross-fade sequence across 2–3 frames inside a `sticky` frame (`min-h-[180svh]` desktop only) illustrating arrival → pose → instant selection. | Clean 2–3 card vertical stack with normal scroll. |
| **Act 3** | **The Prints** | Verified `1×4`, `2×8` (cut to `1×4`), and `4×6` strip proportions paired with physical print proof (`doc-em-carnivale-01`, `doc-epsilon-eridani-01`) & Soft Copy strip showcase | Split-screen reveal: crisp strip slides subtly into alignment alongside quiet typographic specs (*Print Format · Custom Frame · QR Timelapse*). | Side-by-side / stacked static print showcase. |
| **Act 4** | **The Memories** | Curated Event Documentations (`PortfolioCard` uniform `5:4` covers) leading into `/portfolio/:slug` | Staggered editorial entrance (`translateY(16px) → 0`, `opacity: 0 → 1`) with zero scroll hijacking; click opens dedicated event documentation. | Immediately visible grid, no stagger wait. |
| **Act 5** | **The Brand** | EMPress and Co. official gold logo/monogram + restrained brand statement grounded in Cebu craft | Quiet hairline rule draw (`scaleX: 0 → 1`) and centered serif typography breathing room on Soft White / Midnight Navy contrast shift. | Fully rendered static rule & headline. |
| **Act 6** | **The Invitation (CTA)** | Clean, centered invitation (*"Planning an upcoming celebration?"*) → `Inquire Now` (`/book`) | Zero distracting motion; full focus on the clear primary action button and response expectations. | Identical static CTA band. |

---

## 4. Performance & Accessibility Guardrails

1. **Composite-only properties:** Animate exclusively `transform` and `opacity` — never `filter: blur()`, `height`, `top`, or CSS box-shadow during scroll.
2. **No scroll hijacking:** Keep normal wheel/touch velocity; never lock scroll or hijack `Escape` / `PageDown` / `Home` / `End` keys.
3. **Mobile choreography budget:** Disable multi-viewport `sticky` cross-fades below `md:` (`768px`) where short dynamic viewports (`dvh`/`svh`) and iOS Safari toolbars cause jitter. Keep subtle reveals or static rhythm instead.
4. **Asset discipline:**
   - Preload only the Act 1 Hero image (`loading="eager"`, `fetchPriority="high"`).
   - Provide responsive `srcset` (`640w`, `1024w`, `1600w`) WebP exports for Act 2–4 photography.
   - Keep `CLS = 0` via explicit `aspect-[...]` wrappers and `width`/`height` attributes.
5. **Reduced motion (`prefers-reduced-motion: reduce`):** Gate all `useScroll` / `useTransform` values via `useReducedMotion()`, rendering static resting positions and full opacity immediately.
6. **Optional Escape Hatch:** Provide a small `data-scroll-story="off"` switch or isolated component folder (`src/components/story/`) so the scrollytelling layer can be A/B tested or toggled cleanly without risking the core routes (`Portfolio`, `Services`, `About`, `Book`).

---

## 5. Recommended Implementation Phases (When Ready)

1. **Asset Prep:** Capture or select 1 high-resolution wide landscape editorial shot for Act 1 desktop hero (complementing the current `2:3` masquerade strip) and 2–3 high-resolution physical print hand-held shots for Act 3.
2. **Prototype (Branch):** Build Act 1–3 behind a clean isolated component using existing `motion/react` `useScroll` + `useTransform` only.
3. **Real-Device Testing:** Test on mid-range Android Chrome, iOS Safari, and Desktop Chrome/Edge/Firefox verifying `60fps` scroll performance, zero layout shift, and reduced-motion toggle.
4. **Production Gate:** Re-run Lighthouse (target Performance ≥ 90 mobile, Accessibility = 100) before merging.
