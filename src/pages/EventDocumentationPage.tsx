import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { CURATED_DOCUMENTATION_EVENTS } from '@/data/curatedGallery';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import {
  buildLightboxItems,
  formatEventDate,
} from '@/components/portfolio/portfolioUtils';

export function EventDocumentationPage() {
  const { slug } = useParams<{ slug: string }>();
  const { events, isLoading } = usePortfolio();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const event = useMemo(() => {
    if (!slug) return null;
    if (events.length > 0) {
      return events.find((item) => item.slug === slug) ?? null;
    }
    return (
      CURATED_DOCUMENTATION_EVENTS.find((item) => item.slug === slug) ?? null
    );
  }, [events, slug]);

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
          aria-label="Loading event documentation"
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

  if (!event) {
    return (
      <section className="section-py-lg bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
            Event Documentation
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink">
            Documentation <em className="italic">not found.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[48ch] font-sans text-lead text-ink-secondary">
            The event gallery you requested could not be found or has not been
            published yet.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Button to="/portfolio" variant="outline-dark" size="md">
              <ArrowLeft
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Back to Event Documentations
            </Button>
            <Button to="/book" variant="primary" size="md">
              Book Your Event
            </Button>
          </div>
        </Container>
      </section>
    );
  }

  const formattedDate = formatEventDate(event.eventDate);
  const metaLine = [formattedDate, event.location].filter(Boolean).join(' · ');
  const photoCount = orderedPhotos.length;

  return (
    <>
      {/* Editorial Navy header band */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <Link
            to="/portfolio"
            className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline underline-offset-4 transition-colors duration-200 hover:text-gold hover:underline"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Back to Event Documentations
          </Link>

          <p className="eyebrow-rule editorial-nums mt-7 font-sans text-eyebrow font-medium uppercase text-gold">
            {event.category} &middot; {photoCount}{' '}
            {photoCount === 1 ? 'Photo' : 'Photos'}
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
        </Container>
      </section>

      {/* Dedicated Documentation Gallery Band (Soft White) */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="wide">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {orderedPhotos.map((photo, index) => (
              <Reveal key={photo.id} delay={Math.min(index * 0.04, 0.2)}>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${photoCount}: ${photo.altText || event.title}`}
                  className="group relative block aspect-[5/4] w-full cursor-pointer overflow-hidden rounded-xs border border-border-light bg-navy text-left focus-visible:outline-offset-4"
                >
                  <img
                    src={photo.url}
                    alt={photo.altText || event.title}
                    width={photo.width || 1600}
                    height={photo.height || 1280}
                    loading="lazy"
                    decoding="async"
                    className="empress-media-zoom h-full w-full object-cover"
                  />
                </button>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border-light pt-8 sm:flex-row sm:items-center">
            <Button to="/portfolio" variant="outline-dark" size="md">
              <ArrowLeft
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              Back to Event Documentations
            </Button>
            <Button to="/book" variant="primary" size="md">
              Book Your Event
            </Button>
          </div>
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