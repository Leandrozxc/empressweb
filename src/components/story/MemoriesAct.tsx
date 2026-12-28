import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AlertCircle, ArrowRight, ArrowUpRight, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryImage } from '@/components/portfolio/GalleryImage';
import { PortfolioCard } from '@/components/portfolio/PortfolioCard';
import type { PortfolioEvent } from '@/types';

export interface MemoriesActProps {
  events: PortfolioEvent[];
  moreEvents?: PortfolioEvent[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Act 04 — The Memories.
 * Showcases featured event documentations with a scroll-drawn hairline gold rule
 * and subtle staggered vertical settle, plus a ruled index of all remaining major events.
 */
export function MemoriesAct({
  events,
  moreEvents = [],
  isLoading,
  error,
  reload,
}: MemoriesActProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'center 45%'],
  });

  const ruleTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['scaleX(0)', 'scaleX(1)'],
  );
  const colZeroTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 20px, 0px)', 'translate3d(0px, 0px, 0px)'],
  );
  const colOneTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 34px, 0px)', 'translate3d(0px, 0px, 0px)'],
  );
  const colTwoTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 48px, 0px)', 'translate3d(0px, 0px, 0px)'],
  );
  const columnTransforms = [colZeroTransform, colOneTransform, colTwoTransform];

  return (
    <section
      ref={sectionRef}
      className="section-py-lg overflow-x-clip border-b border-border-light bg-ivory text-ink"
    >
      <Container size="wide">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Selected Work"
              title={
                <>
                  Moments in <em className="italic">print.</em>
                </>
              }
              description="Our major event showcases from real EMPress Photobooth celebrations across Cebu."
              theme="light"
            />
          </Reveal>

          <Reveal delay={0.06}>
            <Link
              to="/portfolio"
              className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline"
            >
              Explore Full Portfolio
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>

        {/* Scroll-linked gold hairline rule draw */}
        <div aria-hidden="true" className="relative mt-8 h-px w-full bg-border-light">
          <motion.div
            className="absolute inset-0 origin-left bg-gold-muted"
            style={prefersReducedMotion ? { transform: 'scaleX(1)' } : { transform: ruleTransform }}
          />
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [0, 1, 2].map((slot) => (
              <div
                key={slot}
                aria-hidden="true"
                className="aspect-[5/4] w-full animate-pulse rounded-xs border border-border-light bg-ivory-alt"
              />
            ))
          ) : error && events.length === 0 ? (
            <div
              role="alert"
              className="col-span-full mx-auto flex max-w-lg flex-col items-center rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory-alt px-6 py-8 text-center"
            >
              <AlertCircle
                className="h-5 w-5 text-error-light"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="mt-3 font-serif text-xl font-normal text-ink">
                Unable to load featured highlights
              </p>
              <p className="mt-1.5 font-sans text-sm text-ink-secondary">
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
          ) : (
            events.map((event, index) => (
              <motion.div
                key={event.id}
                className="h-full"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { transform: columnTransforms[index % columnTransforms.length] }
                }
              >
                <PortfolioCard event={event} />
              </motion.div>
            ))
          )}
        </div>

        {!isLoading && !error && moreEvents.length > 0 ? (
          <div className="mt-16 border-t border-border-light-strong pt-10">
            <div className="mb-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  More Events Covered
                </p>
                <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
                  Every major gathering <em className="italic">so far.</em>
                </h3>
              </div>
              <p className="editorial-nums font-sans text-xs uppercase tracking-[0.16em] text-ink-muted">
                {String(events.length + moreEvents.length).padStart(2, '0')} Total Events
              </p>
            </div>

            <ul className="border-t border-border-light">
              {moreEvents.map((event, index) => {
                const orderedPhotos = [...event.photos].sort(
                  (a, b) => a.displayOrder - b.displayOrder,
                );
                const coverPhoto =
                  (event.coverImageUrl
                    ? orderedPhotos.find((p) => p.url === event.coverImageUrl)
                    : undefined) ?? orderedPhotos[0] ?? null;
                const coverUrl = event.coverImageUrl || coverPhoto?.url || null;
                const isPortraitCover =
                  coverPhoto?.aspectRatio === 'portrait' ||
                  (coverPhoto?.height != null &&
                    coverPhoto?.width != null &&
                    coverPhoto.height > coverPhoto.width);
                const photoCount =
                  event.photos.length > 0 ? event.photos.length : coverUrl ? 1 : 0;

                return (
                  <li key={event.id} className="border-b border-border-light">
                    <Link
                      to={`/portfolio/${event.slug}`}
                      className="group flex items-center gap-4 py-4 text-left no-underline transition-colors duration-200 hover:bg-ivory-alt/70 sm:gap-6 sm:px-3"
                    >
                      <span className="editorial-nums hidden w-7 shrink-0 font-sans text-xs font-medium tracking-[0.16em] text-gold-ink sm:inline">
                        {String(events.length + index + 1).padStart(2, '0')}
                      </span>

                      {coverUrl ? (
                        <div
                          className={`relative aspect-[5/4] w-20 shrink-0 overflow-hidden rounded-xs border border-border-light bg-navy sm:w-24 ${
                            isPortraitCover ? 'p-1' : ''
                          }`}
                        >
                          <GalleryImage
                            src={coverUrl}
                            alt={coverPhoto?.altText || event.title}
                            width={coverPhoto?.width ?? (isPortraitCover ? 933 : 1600)}
                            height={coverPhoto?.height ?? (isPortraitCover ? 1400 : 1280)}
                            loading="lazy"
                            decoding="async"
                            className={`h-full w-full ${
                              isPortraitCover ? 'object-contain' : 'object-cover'
                            }`}
                            fallbackAspectClassName="aspect-[5/4]"
                            fallbackTheme="dark"
                            fallbackLabel={event.title}
                          />
                        </div>
                      ) : null}

                      <div className="min-w-0 flex-1">
                        <p className="editorial-nums font-sans text-[10.5px] font-medium uppercase tracking-[0.18em] text-gold-ink">
                          {event.category}
                          {photoCount > 0 ? (
                            <span className="text-ink-muted">
                              {' '}
                              &middot; {photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-1 truncate font-serif text-xl font-normal text-ink sm:text-2xl">
                          {event.title}
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xs border border-border-light text-ink transition-colors duration-200 group-hover:border-navy group-hover:bg-navy group-hover:text-ivory"
                      >
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
