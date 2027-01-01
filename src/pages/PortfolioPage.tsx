import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowRight, RotateCw } from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import {
  CURATED_DOCUMENTATION_EVENTS,
  CURATED_SOFT_COPIES,
} from '@/data/curatedGallery';
import { PORTFOLIO_CATEGORIES, type PortfolioFilter } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PortfolioCard } from '@/components/portfolio/PortfolioCard';
import { SoftCopyCard } from '@/components/portfolio/SoftCopyCard';
import { buildSoftCopyLightboxItems } from '@/components/portfolio/portfolioUtils';
import { EASE_OUT } from '@/lib/motion';
import { cn } from '@/components/ui/cn';

function parseCategoryParam(value: string | null): PortfolioFilter {
  if (!value) return 'All';
  return (PORTFOLIO_CATEGORIES as readonly string[]).includes(value)
    ? (value as PortfolioFilter)
    : 'All';
}

export function PortfolioPage() {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseCategoryParam(searchParams.get('category'));
  const { events, isLoading, error, source, reload } = usePortfolio({ filter });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [printFormatFilter, setPrintFormatFilter] = useState<'all' | 'strips' | 'cards'>('all');
  const [hasSeenLiveEvents, setHasSeenLiveEvents] = useState(false);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Portfolio — Empress and Co.';
    hasMountedRef.current = true;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (source === 'supabase' && events.length > 0 && !hasSeenLiveEvents) {
      setHasSeenLiveEvents(true);
    }
  }, [source, events.length, hasSeenLiveEvents]);

  // Hide zero-item categories when browsing curated archive so visitors never hit empty tabs,
  // while keeping explicitly deep-linked categories and live Supabase categories visible.
  const visibleFilters: readonly PortfolioFilter[] = useMemo(() => {
    if (hasSeenLiveEvents) {
      return ['All', ...PORTFOLIO_CATEGORIES];
    }
    const populated = PORTFOLIO_CATEGORIES.filter(
      (cat) =>
        cat === filter ||
        CURATED_DOCUMENTATION_EVENTS.some((ev) => ev.category === cat) ||
        CURATED_SOFT_COPIES.some((item) => item.category === cat),
    );
    return ['All', ...populated];
  }, [hasSeenLiveEvents, filter]);

  function handleFilterChange(nextFilter: PortfolioFilter) {
    closeLightbox();
    setPrintFormatFilter('all');
    const nextParams = new URLSearchParams(searchParams);
    if (nextFilter === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextFilter);
    }
    setSearchParams(nextParams, { replace: true });
  }

  const detailQuery =
    filter === 'All' ? '' : `?category=${encodeURIComponent(filter)}`;

  const filteredCuratedDocs = useMemo(
    () =>
      filter === 'All'
        ? CURATED_DOCUMENTATION_EVENTS
        : CURATED_DOCUMENTATION_EVENTS.filter((item) => item.category === filter),
    [filter],
  );

  const displayedEvents = useMemo(() => {
    if (isLoading || error) return [];
    if (events.length > 0) return events;
    if (source === 'unconfigured') return filteredCuratedDocs;
    if (source === 'supabase' && !hasSeenLiveEvents) return filteredCuratedDocs;
    return [];
  }, [events, isLoading, error, source, hasSeenLiveEvents, filteredCuratedDocs]);

  const filteredSoftCopies = useMemo(
    () =>
      filter === 'All'
        ? CURATED_SOFT_COPIES
        : CURATED_SOFT_COPIES.filter((item) => item.category === filter),
    [filter],
  );

  const visibleSoftCopies = useMemo(() => {
    if (printFormatFilter === 'strips') {
      return filteredSoftCopies.filter((item) => item.orientation === 'portrait');
    }
    if (printFormatFilter === 'cards') {
      return filteredSoftCopies.filter((item) => item.orientation === 'landscape');
    }
    return filteredSoftCopies;
  }, [filteredSoftCopies, printFormatFilter]);

  const portraitSoftCopies = useMemo(
    () => visibleSoftCopies.filter((item) => item.orientation === 'portrait'),
    [visibleSoftCopies],
  );

  const landscapeSoftCopies = useMemo(
    () => visibleSoftCopies.filter((item) => item.orientation === 'landscape'),
    [visibleSoftCopies],
  );

  const { items: softCopyLightboxItems, indexById: softCopyIndexById } = useMemo(
    () => buildSoftCopyLightboxItems(visibleSoftCopies),
    [visibleSoftCopies],
  );

  function closeLightbox() {
    setLightboxIndex(null);
  }

  function handleOpenSoftCopy(itemId: string) {
    const index = softCopyIndexById[itemId];
    if (typeof index === 'number') {
      setLightboxIndex(index);
    }
  }

  const isFilterSwap = hasMountedRef.current;

  return (
    <>
      {/* Editorial dark page header */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
            Event Archive
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Event Portfolio
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            Selected celebrations, campus milestones, and corporate gatherings
            captured with Empress Photobooth across Cebu.
          </p>
        </Container>
      </section>

      {/* Sticky underline category filter strip */}
      <div className="sticky top-[var(--navbar-height)] z-30 border-b border-border-light bg-ivory">
        <Container size="wide">
          <div className="relative">
            <div
              role="group"
              aria-label="Filter portfolio by event category"
              className="flex gap-6 overflow-x-auto pr-10 [scrollbar-width:none] sm:gap-8 sm:pr-0 [&::-webkit-scrollbar]:hidden"
            >
              {visibleFilters.map((option) => {
                const isActive = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleFilterChange(option)}
                    className={cn(
                      'empress-press relative shrink-0 cursor-pointer whitespace-nowrap py-4 font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200',
                      isActive
                        ? 'text-navy'
                        : 'text-ink-muted hover:text-navy',
                    )}
                  >
                    {option}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gold transition-transform duration-200 ease-[var(--ease-in-out)]',
                        isActive ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-ivory to-transparent sm:hidden"
            />
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {!isLoading && !error
              ? `Showing ${displayedEvents.length} ${displayedEvents.length === 1 ? 'event gallery' : 'event galleries'} and ${filteredSoftCopies.length} ${filteredSoftCopies.length === 1 ? 'sample print' : 'sample prints'}${filter === 'All' ? '' : ` in ${filter}`}.`
              : ''}
          </p>
        </Container>
      </div>

      {/* Section 1: Event Galleries (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="wide">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-border-light pb-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Event Galleries"
              title="Full event showcases."
              description="Live booth sessions and curated print-strip archives from our Cebu celebrations. Select any event to open its gallery."
              theme="light"
            />
            {!isLoading && !error ? (
              <p className="editorial-nums shrink-0 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                {String(displayedEvents.length).padStart(2, '0')}{' '}
                {displayedEvents.length === 1 ? 'Event' : 'Events'}
              </p>
            ) : null}
          </div>

          {isLoading ? (
            <div
              aria-label="Loading event galleries"
              aria-busy="true"
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10"
            >
              {[0, 1, 2].map((index) => (
                <div key={index} className="flex flex-col gap-4">
                  <div className="aspect-[5/4] w-full animate-pulse rounded-xs border border-border-light bg-ivory-alt" />
                  <div className="h-3 w-28 animate-pulse rounded-xs bg-ivory-alt" />
                  <div className="h-6 w-52 animate-pulse rounded-xs bg-ivory-alt" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory-alt p-8"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-error-light"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-serif text-2xl font-normal text-ink">
                    Unable to load gallery
                  </h3>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                    {error}
                  </p>
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={reload}
                    className="mt-5"
                  >
                    <RotateCw
                      className="h-3.5 w-3.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Try Again
                  </Button>
                </div>
              </div>
            </div>
          ) : displayedEvents.length > 0 ? (
            <motion.div
              key={`events-${filter}`}
              initial={
                prefersReducedMotion || !isFilterSwap
                  ? false
                  : { opacity: 0, transform: 'translate3d(0px, 6px, 0px)' }
              }
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.19, ease: EASE_OUT }}
              className="grid grid-cols-1 items-stretch gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              {displayedEvents.map((event, index) => (
                <PortfolioCard
                  key={event.id}
                  event={event}
                  priority={index < 3}
                  to={`/portfolio/${event.slug}${detailQuery}`}
                />
              ))}
            </motion.div>
          ) : (
            <div className="rounded-xs border border-border-light bg-ivory-alt px-6 py-12 text-center sm:px-10">
              <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                No Published Coverage
              </p>
              <h3 className="mt-3 font-serif text-h3 font-normal text-ink">
                No {filter.toLowerCase()} galleries uploaded yet.
              </h3>
              <p className="mx-auto mt-3 max-w-[52ch] font-sans text-sm leading-relaxed text-ink-secondary">
                Explore another category or check availability directly for your
                upcoming celebration.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  onClick={() => handleFilterChange('All')}
                >
                  View All Categories
                </Button>
                <Button to="/book" variant="primary" size="sm">
                  Check Availability
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Section 2: Custom Print Archive (Linen Tint) */}
      <section
        id="custom-print-archive"
        className="section-py-md bg-ivory-alt text-ink"
      >
        <Container size="wide">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-border-light pb-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Custom Print Archive"
              title="Print strips & keepsakes."
              description="Selected 2×8 twin photostrips (cut into 1×4 strips) and 4×6 landscape cards displayed in their full natural proportions."
              theme="light"
            />
            <p className="editorial-nums shrink-0 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              {String(visibleSoftCopies.length).padStart(2, '0')}{' '}
              {visibleSoftCopies.length === 1 ? 'Print' : 'Prints'}
            </p>
          </div>

          {filteredSoftCopies.length > 0 ? (
            <div
              role="group"
              aria-label="Filter custom prints by format"
              className="mb-10 flex flex-wrap gap-2"
            >
              {(
                [
                  { id: 'all', label: `All Formats (${filteredSoftCopies.length})` },
                  {
                    id: 'strips',
                    label: `2×8 → 1×4 Strips (${filteredSoftCopies.filter((i) => i.orientation === 'portrait').length})`,
                  },
                  {
                    id: 'cards',
                    label: `4×6 Landscape Cards (${filteredSoftCopies.filter((i) => i.orientation === 'landscape').length})`,
                  },
                ] as const
              ).map((option) => {
                const active = printFormatFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      closeLightbox();
                      setPrintFormatFilter(option.id);
                    }}
                    className={cn(
                      'empress-press editorial-nums min-h-10 cursor-pointer rounded-xs border px-3.5 font-sans text-xs font-medium uppercase tracking-[0.1em] transition-colors duration-150',
                      active
                        ? 'border-navy bg-navy text-ivory'
                        : 'border-border-light-strong bg-ivory text-ink-secondary hover:border-navy hover:text-navy',
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {visibleSoftCopies.length === 0 ? (
            <div className="rounded-xs border border-border-light bg-ivory px-6 py-12 text-center sm:px-10">
              <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                No Published Prints
              </p>
              <h3 className="mt-3 font-serif text-h3 font-normal text-ink">
                No {filter.toLowerCase()} sample prints uploaded yet.
              </h3>
              <p className="mx-auto mt-3 max-w-[52ch] font-sans text-sm leading-relaxed text-ink-secondary">
                Sample layouts for this category will appear here once added.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  onClick={() => handleFilterChange('All')}
                >
                  View All Categories
                </Button>
                <Button to="/book" variant="primary" size="sm">
                  Check Availability
                </Button>
              </div>
            </div>
          ) : (
            <motion.div
              key={`prints-${filter}-${printFormatFilter}`}
              initial={
                prefersReducedMotion || !isFilterSwap
                  ? false
                  : { opacity: 0, transform: 'translate3d(0px, 6px, 0px)' }
              }
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.19, ease: EASE_OUT }}
              className="flex flex-col gap-14"
            >
              {portraitSoftCopies.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                  {portraitSoftCopies.map((item) => (
                    <SoftCopyCard key={item.id} item={item} onOpen={handleOpenSoftCopy} />
                  ))}
                </div>
              ) : null}

              {landscapeSoftCopies.length > 0 ? (
                <div
                  className={cn(
                    portraitSoftCopies.length > 0
                      ? 'border-t border-border-light pt-10'
                      : '',
                  )}
                >
                  {portraitSoftCopies.length > 0 ? (
                    <p className="editorial-nums mb-6 font-sans text-eyebrow font-medium uppercase text-ink-muted">
                      4&times;6 Landscape Cards
                    </p>
                  ) : null}
                  <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
                    {landscapeSoftCopies.map((item) => (
                      <SoftCopyCard key={item.id} item={item} onOpen={handleOpenSoftCopy} />
                    ))}
                  </div>
                </div>
              ) : null}
            </motion.div>
          )}
        </Container>
      </section>

      {/* Bottom light CTA strip contrasting crisply against dark Footer */}
      <section className="section-py-sm border-t border-border-light bg-ivory text-ink">
        <Container
          size="default"
          className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              Upcoming Celebration
            </p>
            <p className="mt-2 font-serif text-2xl font-normal text-ink sm:text-3xl">
              Planning an event in Cebu?
            </p>
          </div>
          <Button to="/book" variant="primary" size="md">
            Check Availability
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Button>
        </Container>
      </section>

      <Lightbox
        items={softCopyLightboxItems}
        currentIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
