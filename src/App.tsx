import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { PageShell } from '@/components/layout/PageShell';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { HomePage } from '@/pages/HomePage';

const PortfolioPage = lazy(() =>
  import('@/pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage }))
);
const EventDocumentationPage = lazy(() =>
  import('@/pages/EventDocumentationPage').then((m) => ({
    default: m.EventDocumentationPage,
  }))
);
const ServicesPage = lazy(() =>
  import('@/pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const AboutPage = lazy(() =>
  import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const BookPage = lazy(() =>
  import('@/pages/BookPage').then((m) => ({ default: m.BookPage }))
);

function RouteFallback() {
  return (
    <div
      className="flex min-h-[60svh] items-center justify-center bg-ivory text-ink-muted"
      role="status"
      aria-live="polite"
    >
      <span className="font-sans text-eyebrow uppercase">
        Loading
      </span>
    </div>
  );
}

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/portfolio/:slug" element={<EventDocumentationPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/book" element={<BookPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <PageShell>
          <AppRoutes />
        </PageShell>
      </BrowserRouter>
    </MotionConfig>
  );
}
