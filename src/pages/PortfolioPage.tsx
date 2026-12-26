import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, RotateCw } from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { PORTFOLIO_CATEGORIES, type PortfolioFilter } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import { ArchivePlaceholderFrame } from '@/components/portfolio/ArchivePlaceholderFrame';
import { PortfolioCard } from '@/components/portfolio/PortfolioCard';
import { buildLightboxItems } from '@/components/portfolio/portfolioUtils';
import { cn } from '@/components/ui/cn';

const FILTER_OPTIONS: readonly PortfolioFilter[] = [
  'All',
  ...PORTFOLIO_CATEGORIES,
];

const TAB_EASE = [0.23, 1, 0.32, 1] as const;

export function PortfolioPage() {
  const prefersReducedMotion = useReducedMotion();
  const { events, filter, setFilter, isLoading, error, source, reload } =
    usePortfolio();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { items: lightboxItems, startIndexByEventId } = useMemo(
    () => buildLightboxItems(events),
    [events],
  );

  function handleOpenEvent(eventId: string) {
    const startIndex = startIndexByEventId[eventId];
    if (typeof startIndex === 'number') {
      setLightboxIndex(startIndex);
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
          <div
            role="tablist"
            aria-label="Filter portfolio by event category"
            className="flex gap-6 overflow-x-auto sm:gap-8"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setLightboxIndex(null);
                    setFilter(option);
                  }}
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
        </Container>
      </div>

      {/* Main gallery content */}
      <section className="section-py-md min-h-[50svh] bg-ivory text-ink">
        <Container size="wide">
          {/* Loading skeleton */}
          {isLoading ? (
            <div
              aria-label="Loading portfolio galleries"
              aria-busy="true"
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10"
            >
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index} className="flex flex-col gap-4">
                  <div className="aspect-[4/5] w-full animate-pulse rounded-xs border border-border-light bg-ivory-alt" />
                  <div className="h-3 w-24 animate-pulse rounded-xs bg-ivory-alt" />
                  <div className="h-6 w-48 animate-pulse rounded-xs bg-ivory-alt" />
                </div>
              ))}
            </div>
          ) : error ? (
            /* Error state with retry */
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
                  <h2 className="font-serif text-2xl font-normal text-ink">
                    Unable to load gallery
                  </h2>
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
                    <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    Try Again
                  </Button>
                </div>
              </div>
            </div>
          ) : events.length > 0 ? (
            /* Published portfolio grid */
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
              {events.map((event, index) => (
                <Reveal key={event.id} delay={Math.min(index * 0.04, 0.2)}>
                  <PortfolioCard event={event} onOpen={handleOpenEvent} />
                </Reveal>
              ))}
            </div>
          ) : (
            /* Honest architectural empty state — zero fabricated clients/events */
            <div className="flex flex-col gap-12">
              <div className="mx-auto max-w-2xl text-center">
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  {source === 'unconfigured' ? 'Archive Pending Connection' : 'Curated Collection'}
                </p>
                <h2 className="mt-3 font-serif text-h2 font-normal text-ink">
                  {filter === 'All'
                    ? 'Curated event galleries will appear here.'
                    : `No published ${filter.toLowerCase()} yet.`}
                </h2>
                <p className="mt-4 font-sans text-base leading-relaxed text-ink-secondary">
                  We publish only verified EMPress and Co. event photographs.
                  Real celebration galleries will be added once uploaded and
                  approved for display.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                  {filter !== 'All' ? (
                    <Button
                      type="button"
                      variant="outline-dark"
                      size="md"
                      onClick={() => setFilter('All')}
                    >
                      View All Categories
                    </Button>
                  ) : null}
                  <Button to="/book" variant="secondary" size="md">
                    Inquire for Your Event
                  </Button>
                </div>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
                {(filter === 'All'
                  ? PORTFOLIO_CATEGORIES.slice(0, 3)
                  : [filter]
                ).map((label, index) => (
                  <Reveal key={label} delay={index * 0.05}>
                    <ArchivePlaceholderFrame
                      indexLabel={String(index + 1).padStart(2, '0')}
                      label={label}
                      caption="Real EMPress studio photographs pending publication."
                      theme="light"
                    />
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>

      {/* Bottom dark CTA strip */}
      <section
        data-surface="dark"
        className="section-py-sm border-t border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="default" className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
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
        items={lightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
