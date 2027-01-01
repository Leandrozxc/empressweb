import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Link2, RotateCw } from 'lucide-react';
import { usePortfolioEvent } from '@/hooks/usePortfolio';
import {
  CURATED_DOCUMENTATION_EVENTS,
  CURATED_SOFT_COPIES,
} from '@/data/curatedGallery';
import { PORTFOLIO_CATEGORIES } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ArchivePlaceholderFrame } from '@/components/portfolio/ArchivePlaceholderFrame';
import { GalleryImage } from '@/components/portfolio/GalleryImage';
import { SoftCopyCard } from '@/components/portfolio/SoftCopyCard';
import {
  buildLightboxItems,
  buildSoftCopyLightboxItems,
  formatEventDate,
} from '@/components/portfolio/portfolioUtils';

export function EventDocumentationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const {
    event: remoteEvent,
    isLoading,
    error,
    source,
    reload,
  } = usePortfolioEvent(slug);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [printLightboxIndex, setPrintLightboxIndex] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const previousTitleRef = useRef<string | null>(null);

  const categoryParam = searchParams.get('category');
  const activeCategory =
    categoryParam &&
    (PORTFOLIO_CATEGORIES as readonly string[]).includes(categoryParam)
      ? categoryParam
      : null;
  const backToPortfolioUrl = activeCategory
    ? `/portfolio?category=${encodeURIComponent(activeCategory)}`
    : '/portfolio';

  useEffect(() => {
    setLightboxIndex(null);
    setPrintLightboxIndex(null);
    setCopiedLink(false);
  }, [slug]);

  const handleCopyEventLink = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  };

  const event = useMemo(() => {
    if (!slug || isLoading || error) return null;
    if (remoteEvent) return remoteEvent;
    if (source === 'unconfigured' || source === 'supabase') {
      return (
        CURATED_DOCUMENTATION_EVENTS.find((item) => item.slug === slug) ?? null
      );
    }
    return null;
  }, [slug, isLoading, error, remoteEvent, source]);

  useEffect(() => {
    previousTitleRef.current = document.title;
    return () => {
      if (previousTitleRef.current !== null) {
        document.title = previousTitleRef.current;
      }
    };
  }, []);

  useEffect(() => {
    document.title = event
      ? `${event.title} — Empress and Co.`
      : 'Event Gallery — Empress and Co.';
  }, [event]);

  const orderedPhotos = useMemo(() => {
    if (!event) return [];
    if (event.photos.length > 0) {
      return [...event.photos].sort((a, b) => a.displayOrder - b.displayOrder);
    }
    if (event.coverImageUrl) {
      return [
        {
          id: `${event.id}-cover`,
          eventId: event.id,
          url: event.coverImageUrl,
          altText: `${event.title} — ${event.category}`,
          aspectRatio: 'landscape' as const,
          width: 1600,
          height: 1280,
          displayOrder: 1,
          createdAt: '',
        },
      ];
    }
    return [];
  }, [event]);

  const { items: lightboxItems } = useMemo(
    () => (event ? buildLightboxItems([event]) : { items: [] }),
    [event],
  );

  const isPrintArchive = useMemo(
    () =>
      orderedPhotos.length > 0 &&
      orderedPhotos.every(
        (photo) =>
          photo.aspectRatio === 'portrait' ||
          (photo.height != null && photo.width != null && photo.height > photo.width),
      ),
    [orderedPhotos],
  );

  const siblingEvents = useMemo(
    () =>
      activeCategory
        ? CURATED_DOCUMENTATION_EVENTS.filter((item) => item.category === activeCategory)
        : CURATED_DOCUMENTATION_EVENTS,
    [activeCategory],
  );

  const matchingSoftCopies = useMemo(
    () =>
      event && !isPrintArchive
        ? CURATED_SOFT_COPIES.filter((item) => item.eventTitle === event.title)
        : [],
    [event, isPrintArchive],
  );

  const { items: printLightboxItems, indexById: printIndexById } = useMemo(
    () => buildSoftCopyLightboxItems(matchingSoftCopies),
    [matchingSoftCopies],
  );

  if (isLoading && !event) {
    return (
      <>
        <section
          data-surface="dark"
          className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
        >
          <Container size="wide">
            <div className="h-3.5 w-44 animate-pulse rounded-xs bg-navy-elevated" />
            <div className="mt-6 h-3 w-36 animate-pulse rounded-xs bg-navy-elevated" />
            <div className="mt-4 h-12 w-full max-w-xl animate-pulse rounded-xs bg-navy-elevated" />
          </Container>
        </section>

        <section
          aria-label="Loading event gallery"
          aria-busy="true"
          className="section-py-md bg-ivory text-ink"
        >
          <Container size="wide">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {[0, 1, 2, 3, 4].map((slot) => (
                <div
                  key={slot}
                  className="aspect-[5/4] w-full animate-pulse rounded-xs border border-border-light bg-ivory-alt"
                />
              ))}
            </div>
          </Container>
        </section>
      </>
    );
  }

  if (error) {
    return (
      <section className="section-py-lg bg-ivory text-ink">
        <Container size="narrow">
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
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  Event Gallery
                </p>
                <h1 className="mt-2 font-serif text-3xl font-normal text-ink">
                  Unable to load gallery
                </h1>
                <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                  {error}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={reload}
                  >
                    <RotateCw
                      className="h-3.5 w-3.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Try Again
                  </Button>
                  <Button to={backToPortfolioUrl} variant="secondary" size="sm">
                    <ArrowLeft
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    Back to Event Galleries
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (!event) {
    return (
      <section className="section-py-lg bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
            Event Gallery
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink">
            Gallery Not Found
          </h1>
          <p className="mx-auto mt-4 max-w-[48ch] font-sans text-lead text-ink-secondary">
            The event gallery you requested could not be found or has not been
            published yet.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Button to={backToPortfolioUrl} variant="outline-dark" size="md">
              <ArrowLeft
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Back to Event Galleries
            </Button>
            <Button to="/book" variant="primary" size="md">
              Check Availability
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  const formattedDate = formatEventDate(event.eventDate);
  const metaLine = [formattedDate, event.location].filter(Boolean).join(' · ');
  const photoCount = orderedPhotos.length;
  const curatedIndex = siblingEvents.findIndex((item) => item.slug === event.slug);
  const prevCuratedEvent =
    curatedIndex >= 0 && siblingEvents.length > 1
      ? siblingEvents[(curatedIndex - 1 + siblingEvents.length) % siblingEvents.length]
      : null;
  const nextCuratedEvent =
    curatedIndex >= 0 && siblingEvents.length > 1
      ? siblingEvents[(curatedIndex + 1) % siblingEvents.length]
      : null;
  const hasMatchingSoftCopies = matchingSoftCopies.length > 0;
  const bookHref = `/book?type=${encodeURIComponent(event.category)}`;
  const galleryGridClass =
    photoCount === 1
      ? 'mx-auto grid max-w-md grid-cols-1 gap-6'
      : photoCount === 2
        ? 'mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8'
        : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8';
  const querySuffix = activeCategory
    ? `?category=${encodeURIComponent(activeCategory)}`
    : '';

  return (
    <>
      {/* Editorial Navy header band */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <Link
            to={backToPortfolioUrl}
            className="group inline-flex min-h-11 items-center gap-2 py-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline underline-offset-4 transition-colors duration-200 hover:text-gold hover:underline sm:min-h-9"
          >
            <ArrowLeft
              className="empress-arrow-nudge-left h-4 w-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Back to Event Galleries
          </Link>

          <p className="eyebrow-rule editorial-nums mt-7 font-sans text-eyebrow font-medium uppercase text-gold">
            {event.category} &middot; {photoCount}{' '}
            {photoCount === 1 ? 'Photo' : 'Photos'} &middot;{' '}
            {isPrintArchive ? 'Print Archive' : 'Live Coverage'}
          </p>

          <h1 className="mt-4 max-w-[22ch] font-serif text-h1 font-normal text-ink-on-dark">
            {event.title}
          </h1>

          {metaLine ? (
            <p className="editorial-nums mt-4 font-sans text-sm text-ink-on-dark-muted">
              {metaLine}
            </p>
          ) : null}

          {event.description ? (
            <p className="mt-4 max-w-[60ch] font-sans text-lead text-ink-on-dark-muted">
              {event.description}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyEventLink}
              className="empress-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-dark-gold bg-transparent px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-ink-on-dark hover:border-gold hover:text-gold"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  Copy Event Link
                </>
              )}
            </button>
            <span className="sr-only" aria-live="polite">
              {copiedLink ? 'Event gallery link copied to clipboard.' : ''}
            </span>
          </div>
        </Container>
      </section>

      {/* Dedicated Documentation Gallery Band (Soft White) */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="wide">
          {hasMatchingSoftCopies ? (
            <div className="mb-8 flex justify-end">
              <a
                href="#event-custom-prints"
                className="group inline-flex min-h-11 items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink no-underline underline-offset-4 hover:underline sm:min-h-9"
              >
                View Matching Custom Prints ({matchingSoftCopies.length})
                <ArrowRight
                  className="empress-arrow-nudge h-3.5 w-3.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </a>
            </div>
          ) : null}

          <div className={galleryGridClass}>
            {orderedPhotos.map((photo, index) => {
              const isPortrait =
                photo.aspectRatio === 'portrait' ||
                (photo.height != null &&
                  photo.width != null &&
                  photo.height > photo.width);
              const aspectClass = isPortrait ? 'aspect-[2/3]' : 'aspect-[5/4]';

              return (
                <Reveal key={photo.id} delay={Math.min(index * 0.04, 0.2)}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open photo ${index + 1} of ${photoCount}: ${photo.altText || event.title}`}
                    className={`group empress-card-press relative block ${aspectClass} w-full cursor-pointer overflow-hidden rounded-xs border border-border-light text-left focus-visible:outline-offset-4 ${
                      isPortrait ? 'bg-ivory-alt p-3' : 'bg-navy'
                    }`}
                  >
                    <GalleryImage
                      src={photo.url}
                      alt={photo.altText || event.title}
                      width={photo.width || (isPortrait ? 933 : 1600)}
                      height={photo.height || (isPortrait ? 1400 : 1280)}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : undefined}
                      decoding="async"
                      className={`empress-media-zoom h-full w-full ${
                        isPortrait ? 'object-contain' : 'object-cover'
                      }`}
                      fallback={
                        <ArchivePlaceholderFrame
                          label={event.title}
                          caption="Photograph temporarily unavailable."
                          aspectClassName={aspectClass}
                          className="rounded-none border-0"
                        />
                      }
                    />
                  </button>
                </Reveal>
              );
            })}
          </div>

          {prevCuratedEvent && nextCuratedEvent ? (
            <nav
              aria-label="Browse neighboring event galleries"
              className="mt-14 grid gap-6 border-t border-border-light pt-8 sm:grid-cols-2"
            >
              <Link
                to={`/portfolio/${prevCuratedEvent.slug}${querySuffix}`}
                className="group flex min-h-11 flex-col items-start no-underline"
              >
                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                  <ArrowLeft
                    className="empress-arrow-nudge-left h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  Previous Event
                </span>
                <span className="mt-1 font-serif text-xl font-normal text-ink group-hover:text-gold-ink">
                  {prevCuratedEvent.title}
                </span>
              </Link>

              <Link
                to={`/portfolio/${nextCuratedEvent.slug}${querySuffix}`}
                className="group flex min-h-11 flex-col items-start text-left no-underline sm:items-end sm:text-right"
              >
                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                  Next Event
                  <ArrowRight
                    className="empress-arrow-nudge h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1 font-serif text-xl font-normal text-ink group-hover:text-gold-ink">
                  {nextCuratedEvent.title}
                </span>
              </Link>
            </nav>
          ) : null}

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border-light pt-8 sm:flex-row sm:items-center">
            <Button to={backToPortfolioUrl} variant="outline-dark" size="md">
              <ArrowLeft
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Back to Event Galleries
            </Button>
            <Button to={bookHref} variant="primary" size="md">
              Check Availability
            </Button>
          </div>
        </Container>
      </section>

      {hasMatchingSoftCopies ? (
        <section
          id="event-custom-prints"
          className="section-py-md border-t border-border-light bg-ivory-alt text-ink"
        >
          <Container size="wide">
            <div className="mb-10 border-b border-border-light pb-6">
              <SectionHeading
                eyebrow="Matching Custom Prints"
                title="Print designs from this event."
                description="Actual custom keepsake layouts produced for this celebration. Tap any print to inspect closely or request a similar style."
                theme="light"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {matchingSoftCopies.map((item) => (
                <SoftCopyCard
                  key={item.id}
                  item={item}
                  onOpen={(id) => {
                    const idx = printIndexById[id];
                    if (typeof idx === 'number') setPrintLightboxIndex(idx);
                  }}
                />
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <Lightbox
        items={lightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />

      <Lightbox
        items={printLightboxItems}
        currentIndex={printLightboxIndex}
        onClose={() => setPrintLightboxIndex(null)}
        onNavigate={setPrintLightboxIndex}
      />
    </>
  );
}