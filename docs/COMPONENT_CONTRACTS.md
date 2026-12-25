# EMPress and Co. — Component & Service Contracts

This document is the shared contract between **Agent 2 (Design)**, **Agent 3 (Frontend)**, and **Agent 4 (Backend)**. All parallel work MUST adhere to these exact exports and signatures.

---

## 1. Shared Domain Types (`src/types/`)
Import from `@/types`:
- `PORTFOLIO_CATEGORIES`, `PortfolioCategory`, `PortfolioFilter`, `PortfolioPhoto`, `PortfolioEvent`
- `BOOKING_EVENT_TYPES`, `PREFERRED_SERVICE_OPTIONS`, `BookingEventType`, `BookingStatus`, `PreferredServiceOption`, `BookingInquiryInput`, `BookingInquiryRecord`, `BookingSubmissionResult`
- `PrintFormat`, `ServiceOffering`, `ServiceAddon`
- `AdminRole`, `AdminProfile`, `ClientGallery`, `OrganizationFrame` (future reserved)

---

## 2. Backend Service Layer (`src/services/`) — Owned by Agent 4

### `src/lib/supabase.ts`
```ts
export const isSupabaseConfigured: boolean;
export const supabase: SupabaseClient | null;
```
Never throws if env vars are missing; returns `null` and sets `isSupabaseConfigured = false`.

### `src/services/portfolioService.ts`
```ts
import type { PortfolioEvent, PortfolioFilter } from '@/types';

export interface PortfolioQueryResult {
  events: PortfolioEvent[];
  source: 'supabase' | 'unconfigured' | 'error';
  errorMessage?: string;
}

export async function fetchPublishedPortfolioEvents(
  filter?: PortfolioFilter
): Promise<PortfolioQueryResult>;

export async function fetchFeaturedPortfolioEvents(
  limit?: number
): Promise<PortfolioQueryResult>;
```
Rules:
- Returns only `isPublished = true` events ordered by `displayOrder ASC, eventDate DESC NULLS LAST, createdAt DESC`.
- Never fabricates fake clients/events when empty or unconfigured; returns `events: []`.

### `src/services/bookingService.ts`
```ts
import type { BookingInquiryInput, BookingSubmissionResult } from '@/types';

export async function submitBookingInquiry(
  input: BookingInquiryInput
): Promise<BookingSubmissionResult>;
```
Rules:
- Attempts Edge Function `submit-booking-inquiry` first when Supabase is configured.
- Falls back to direct `booking_inquiries` insert via `anon` key if Edge Function returns network/not-deployed error.
- If `isSupabaseConfigured === false`, returns:
  `{ success: true, mode: 'local-preview', referenceId: 'PREVIEW-...', message: '...' }` so the UI can clearly note that preview mode is active (no fake claim that an email was sent).

---

## 3. Reusable UI & Layout Components (`src/components/`) — Owned by Agent 3

### `src/components/ui/BrandLogo.tsx`
```ts
export interface BrandLogoProps {
  variant?: 'light' | 'dark'; // 'light' for Midnight Navy bg, 'dark' for Soft White bg
  className?: string;
  showSubtext?: boolean;
}
```
Renders the official logo image from `src/assets/` when present, otherwise a clean editorial wordmark lockup preserving EMPress and Co. typography.

### `src/components/ui/Button.tsx`
```ts
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-light' | 'outline-dark' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  to?: string; // If provided, renders React Router <Link>
  isLoading?: boolean;
}
```

### `src/components/ui/Container.tsx`
```ts
export interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'narrow' | 'default' | 'wide';
}
```

### `src/components/ui/SectionHeading.tsx`
```ts
export interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode; // Supports <em> for Cormorant italic emphasis
  description?: string;
  theme?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}
```

### `src/components/ui/Lightbox.tsx`
```ts
export interface LightboxItem {
  id: string;
  url: string;
  altText: string;
  eventTitle: string;
  category: string;
  eventDate?: string | null;
}

export interface LightboxProps {
  items: LightboxItem[];
  currentIndex: number | null; // null = closed
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}
```
Must support `Escape`, `ArrowLeft`, `ArrowRight`, focus management, and backdrop click to close.

### `src/components/ui/Reveal.tsx`
```ts
export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}
```

---

## 4. Hooks (`src/hooks/`) — Owned by Agent 3

### `src/hooks/usePortfolio.ts`
```ts
export function usePortfolio(options?: { featuredOnly?: boolean; limit?: number }): {
  events: PortfolioEvent[];
  filter: PortfolioFilter;
  setFilter: (filter: PortfolioFilter) => void;
  isLoading: boolean;
  error: string | null;
  source: 'supabase' | 'unconfigured' | 'error' | null;
  reload: () => void;
};
```

### `src/hooks/useBookingForm.ts`
```ts
export function useBookingForm(): {
  form: UseFormReturn<BookingInquiryInput>;
  isSubmitting: boolean;
  result: BookingSubmissionResult | null;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  resetInquiry: () => void;
};
```

---

## 5. Page Exports (`src/pages/`) — Owned by Agent 3
Named exports:
- `HomePage` from `@/pages/HomePage`
- `PortfolioPage` from `@/pages/PortfolioPage`
- `ServicesPage` from `@/pages/ServicesPage`
- `AboutPage` from `@/pages/AboutPage`
- `BookPage` from `@/pages/BookPage`

Layout exports (`src/components/layout/`):
- `PageShell` from `@/components/layout/PageShell`
- `ScrollToTop` from `@/components/layout/ScrollToTop`
