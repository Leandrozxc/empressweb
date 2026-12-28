import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, RotateCw } from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import {
  CURATED_DOCUMENTATION_EVENTS,
  CURATED_SOFT_COPIES,
} from '@/data/curatedGallery';
import { PORTFOLIO_CATEGORIES, type PortfolioFilter } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PortfolioCard } from '@/components/portfolio/PortfolioCard';
import { SoftCopyCard } from '@/components/portfolio/SoftCopyCard';
import {
  buildSoftCopyLightboxItems,
} from '@/components/portfolio/portfolioUtils';
import { cn } from '@/components/ui/cn';

const FILTER_OPTIONS: readonly PortfolioFilter[] = [
  'All',
  ...PORTFOLIO_CATEGORIES,
];

const TAB_EASE = [0.23, 1, 0.32, 1] as const;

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
  const [hasSeenLiveEvents, setHasSeenLiveEvents] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Portfolio — EMPress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (source === 'supabase' && events.length > 0 && !hasSeenLiveEvents) {
      setHasSeenLiveEvents(true);
    }
  }, [source, events.length, hasSeenLiveEvents]);

  function handleFilterChange(nextFilter: PortfolioFilter) {
    closeLightbox();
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

  // Use live Supabase events when populated; fall back to curated local archives
  // only when unconfigured or when Supabase has no published live events.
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

  const portraitSoftCopies = useMemo(
    () => filteredSoftCopies.filter((item) => item.orientation === 'portrait'),
    [filteredSoftCopies],
  );

  const landscapeSoftCopies = useMemo(
    () => filteredSoftCopies.filter((item) => item.orientation === 'landscape'),
    [filteredSoftCopies],
  );

  const { items: softCopyLightboxItems, indexById: softCopyIndexById } = useMemo(
    () => buildSoftCopyLightboxItems(filteredSoftCopies),
    [filteredSoftCopies],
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

  return (
    <>
      {/* Editorial dark page header */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
            Curated Archive
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Event <em className="italic">portfolio.</em>
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            Selected celebrations, campus milestones, and corporate gatherings
            captured with EMPress and Co. across Cebu.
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
              {FILTER_OPTIONS.map((option) => {
                const isActive = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleFilterChange(option)}
                    className={cn(
                      'relative shrink-0 cursor-pointer whitespace-nowrap py-4 font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200',
                      isActive
                        ? 'text-navy'
                        : 'text-ink-muted hover:text-navy',
                    )}
                  >
                    {option}
                    {isActive ? (
                      prefersReducedMotion ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-gold"
                        />
                      ) : (
                        <motion.span
                          layoutId="portfolio-filter-indicator"
                          transition={{ duration: 0.2, ease: TAB_EASE }}
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-gold"
                        />
                      )
                    ) : null}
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
              ? `Showing ${displayedEvents.length} ${displayedEvents.length === 1 ? 'event documentation' : 'event documentations'} and ${filteredSoftCopies.length} ${filteredSoftCopies.length === 1 ? 'soft copy' : 'soft copies'}${filter === 'All' ? '' : ` in ${filter}`}.`
              : ''}
          </p>
        </Container>
      </div>

      {/* Section 1: Event Documentations (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="wide">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-border-light pb-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Event Documentations"
              title={
                <>
                  Branded event <em className="italic">coverage.</em>
                </>
              }
              description="All major EMPress Photobooth event showcases—combining live 5:4 booth coverage and curated print-strip archives. Select any event to open its gallery."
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
              aria-label="Loading event documentations"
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
            <div className="grid grid-cols-1 items-stretch gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {displayedEvents.map((event, index) => (
                <Reveal
                  key={event.id}
                  delay={Math.min(index * 0.04, 0.2)}
                  className="h-full"
                >
                  <PortfolioCard
                    event={event}
                    to={`/portfolio/${event.slug}${detailQuery}`}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-xs border border-border-light bg-ivory-alt px-6 py-12 text-center sm:px-10">
              <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                No Published Coverage
              </p>
              <h3 className="mt-3 font-serif text-h3 font-normal text-ink">
                No {filter.toLowerCase()} documentations uploaded yet.
              </h3>
              <p className="mx-auto mt-3 max-w-[52ch] font-sans text-sm leading-relaxed text-ink-secondary">
                We publish only verified EMPress and Co. event photographs. Explore
                another category or inquire directly for upcoming celebrations.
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
                <Button to="/book" variant="secondary" size="sm">
                  Inquire for Your Event
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Section 2: Curated Soft Copies (Linen Tint) */}
      <section className="section-py-md bg-ivory-alt text-ink">
        <Container size="wide">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-border-light pb-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Curated Soft Copies"
              title={
                <>
                  Print strips &amp; <em className="italic">keepsakes.</em>
                </>
              }
              description="Selected 2×8 twin photostrips (cut into 1×4 strips) and 4×6 landscape cards displayed in their full natural proportions."
              theme="light"
            />
            <p className="editorial-nums shrink-0 font-sans text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              {String(filteredSoftCopies.length).padStart(2, '0')}{' '}
              {filteredSoftCopies.length === 1 ? 'Print' : 'Prints'}
            </p>
          </div>

          {filteredSoftCopies.length === 0 ? (
            <div className="rounded-xs border border-border-light bg-ivory px-6 py-12 text-center sm:px-10">
              <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                No Published Prints
              </p>
              <h3 className="mt-3 font-serif text-h3 font-normal text-ink">
                No {filter.toLowerCase()} soft copies uploaded yet.
              </h3>
              <p className="mx-auto mt-3 max-w-[52ch] font-sans text-sm leading-relaxed text-ink-secondary">
                Print strips from this category will be added once photographed and
                approved for display.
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
                <Button to="/book" variant="secondary" size="sm">
                  Request Custom Frames
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-14">
              {portraitSoftCopies.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                  {portraitSoftCopies.map((item, index) => (
                    <Reveal key={item.id} delay={Math.min(index * 0.03, 0.18)}>
                      <SoftCopyCard item={item} onOpen={handleOpenSoftCopy} />
                    </Reveal>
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
                    {landscapeSoftCopies.map((item, index) => (
                      <Reveal key={item.id} delay={Math.min(index * 0.05, 0.15)}>
                        <SoftCopyCard item={item} onOpen={handleOpenSoftCopy} />
                      </Reveal>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </Container>
      </section>

      {/* Bottom dark CTA strip */}
      <section
        data-surface="dark"
        className="section-py-sm border-t border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container
          size="default"
          className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-muted">
              Upcoming Celebration
            </p>
            <p className="mt-2 font-serif text-2xl font-normal text-ink-on-dark sm:text-3xl">
              Planning an event in Cebu?
            </p>
          </div>
          <Button to="/book" variant="primary" size="md">
            Send an Inquiry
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
