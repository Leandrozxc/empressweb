# EMPress and Co. — Development Roadmap

- [x] **Phase 0 — Discovery & Planning** *(Agent 1)* — Repo/env audit, architecture, ownership map, Supabase plugin check, user approval.
- [x] **Phase 0.5 — Scaffolding & Shared Contracts** *(Agent 1)* — Vite/React/TS/Tailwind v4 setup, `src/types/`, initial `/docs/`.
- [x] **Phase 1 — Brand & Design System** *(Agent 2 → Agent 1)* — `docs/DESIGN_SYSTEM.md`, `src/styles/theme.css`, `src/styles/globals.css`.
- [x] **Phase 2 — Public Website** *(Agent 3, parallel with Phase 3)* — Layout shell, UI primitives, Home, Portfolio + Lightbox, Services, About, Book Us.
- [x] **Phase 3 — Backend Integration** *(Agent 4, parallel with Phase 2)* — Supabase schema + RLS migrations, `submit-booking-inquiry` Edge Function, `src/lib/supabase.ts`, `src/services/`, `docs/API_DOCUMENTATION.md`.
- [x] **Phase 4 — QA, Performance & SEO** *(Agent 5 & Agent 6 in parallel)* — Vitest suite (`docs/QA_REPORT.md`), `index.html` SEO/OG/JSON-LD, `robots.txt`, `sitemap.xml`, `vercel.json`, `docs/PERFORMANCE_SEO_AUDIT.md`, code-splitting, routed QA fixes.
- [x] **Phase 5 — Deployment Readiness** *(Agent 1 + Agent 6)* — Clean `tsc`, `npm test`, `npm run build`, Supabase `empress-web` provisioned & verified (`0001`–`0004` migrations), `vercel.json` ready for preview deploy.
- [x] **Post-Launch Hardening & Conversion Overhaul (PRs #2–#7 + Phases 1–7)** — Curated 10-event / 18-print archive, official `2×8 → 1×4` & `4×6` formats, 6-act scrollytelling + `HeroShowcase` carousel, *"How Quotes & Pricing Work"*, FAQ accordion, 5-step mobile-first booking flow with non-confirmation notices & retry idempotency, lazy Supabase client, and browser QA.

## Future Releases (Architected, Not Built Yet)
- **v2 — Admin Dashboard:** Authenticated booking pipeline, event calendar, client directory, portfolio & photo upload manager, custom organization frames, revenue analytics.
- **v3 — Client Portal:** Private shareable gallery links, password protection, gallery expiration controls, event soft-copy downloads.
