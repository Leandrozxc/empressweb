import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import type { PortfolioEvent } from '@/types';
import { ArchivePlaceholderFrame } from './ArchivePlaceholderFrame';
import { GalleryImage } from './GalleryImage';
import { formatEventDate } from './portfolioUtils';

export interface PortfolioCardProps {
  event: PortfolioEvent;
  to?: string;
  priority?: boolean;
  className?: string;
}

export function PortfolioCard({
  event,
  to,
  priority = false,
  className,
}: PortfolioCardProps) {
  const orderedPhotos = [...event.photos].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const firstPhoto = orderedPhotos[0] ?? null;
  const coverPhotoUrl = event.coverImageUrl || firstPhoto?.url || null;
  const coverPhoto =
    (coverPhotoUrl
      ? orderedPhotos.find((photo) => photo.url === coverPhotoUrl)
      : undefined) ?? firstPhoto;
  const coverAltText = coverPhoto?.altText || event.title;
  const isPortraitCover =
    coverPhoto?.aspectRatio === 'portrait' ||
    (coverPhoto?.height != null &&
      coverPhoto?.width != null &&
      coverPhoto.height > coverPhoto.width);

  const formattedDate = formatEventDate(event.eventDate);
  const photoCount =
    event.photos.length > 0 ? event.photos.length : coverPhotoUrl ? 1 : 0;
  const targetUrl = to ?? `/portfolio/${event.slug}`;
  const loadingMode = priority ? 'eager' : 'lazy';
  const fetchPriority = priority ? 'high' : undefined;

  return (
    <article
      className={cn(
        'group empress-card-press relative flex h-full flex-col',
        className,
      )}
    >
      {coverPhotoUrl ? (
        isPortraitCover ? (
          /* Tactile warm linen flatlay mat eliminates heavy dark navy pillarboxing */
          <div className="relative flex aspect-[5/4] w-full items-center justify-center overflow-hidden rounded-xs border border-border-light bg-ivory-alt p-4 sm:p-5">
            {orderedPhotos.length >= 2 ? (
              <div className="relative flex h-full w-full items-center justify-center">
                <div className="empress-fan-left h-[88%] -rotate-[4deg] -mr-4 overflow-hidden rounded-xs border border-border-light bg-ivory p-1 shadow-[var(--shadow-print)]">
                  <GalleryImage
                    src={orderedPhotos[1].url}
                    alt=""
                    width={orderedPhotos[1].width ?? 933}
                    height={orderedPhotos[1].height ?? 1400}
                    loading={loadingMode}
                    decoding="async"
                    className="h-full w-auto max-w-[140px] object-contain"
                    fallback={
                      <ArchivePlaceholderFrame
                        label={event.title}
                        aspectClassName="aspect-[2/3]"
                        className="h-full rounded-none border-0"
                      />
                    }
                  />
                </div>
                <div className="empress-fan-right relative z-10 h-[92%] rotate-[3deg] overflow-hidden rounded-xs border border-border-light-strong bg-ivory p-1 shadow-[var(--shadow-print)]">
                  <GalleryImage
                    src={coverPhotoUrl}
                    alt={coverAltText}
                    width={coverPhoto?.width ?? 933}
                    height={coverPhoto?.height ?? 1400}
                    loading={loadingMode}
                    fetchPriority={fetchPriority}
                    decoding="async"
                    className="h-full w-auto max-w-[155px] object-contain"
                    fallback={
                      <ArchivePlaceholderFrame
                        label={event.title}
                        aspectClassName="aspect-[2/3]"
                        className="h-full rounded-none border-0"
                      />
                    }
                  />
                </div>
              </div>
            ) : (
              /* Single twin-sheet archive: show two sleek cut 1×4 strips on warm linen mat */
              <div className="relative flex h-full w-full items-center justify-center gap-3">
                <div className="h-[88%] -rotate-[2.5deg] overflow-hidden rounded-xs border border-border-light bg-ivory p-1 shadow-[var(--shadow-print)]">
                  <div className="aspect-[1/3] h-full overflow-hidden">
                    <GalleryImage
                      src={coverPhotoUrl}
                      alt={coverAltText}
                      width={coverPhoto?.width ?? 933}
                      height={coverPhoto?.height ?? 1400}
                      loading={loadingMode}
                      fetchPriority={fetchPriority}
                      decoding="async"
                      className="h-full w-[200%] max-w-none object-cover object-left"
                      fallback={
                        <ArchivePlaceholderFrame
                          label={event.title}
                          aspectClassName="aspect-[1/3]"
                          className="h-full rounded-none border-0"
                        />
                      }
                    />
                  </div>
                </div>
                <div className="h-[90%] translate-y-1 rotate-[2.5deg] overflow-hidden rounded-xs border border-border-light-strong bg-ivory p-1 shadow-[var(--shadow-print)]">
                  <div className="aspect-[1/3] h-full overflow-hidden">
                    <GalleryImage
                      src={coverPhotoUrl}
                      alt=""
                      width={coverPhoto?.width ?? 933}
                      height={coverPhoto?.height ?? 1400}
                      loading={loadingMode}
                      decoding="async"
                      className="h-full w-[200%] max-w-none object-cover object-right"
                      fallback={
                        <ArchivePlaceholderFrame
                          label={event.title}
                          aspectClassName="aspect-[1/3]"
                          className="h-full rounded-none border-0"
                        />
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative block aspect-[5/4] w-full overflow-hidden rounded-xs border border-border-light bg-navy">
            <GalleryImage
              src={coverPhotoUrl}
              alt={coverAltText}
              width={coverPhoto?.width ?? 1600}
              height={coverPhoto?.height ?? 1280}
              loading={loadingMode}
              fetchPriority={fetchPriority}
              decoding="async"
              className="empress-media-zoom h-full w-full object-cover"
              fallback={
                <ArchivePlaceholderFrame
                  label={event.title}
                  caption="Cover photograph temporarily unavailable."
                  aspectClassName="aspect-[5/4]"
                  className="rounded-none border-0"
                />
              }
            />
          </div>
        )
      ) : (
        <ArchivePlaceholderFrame
          label={event.title}
          caption="Gallery photographs pending upload."
          aspectClassName="aspect-[5/4]"
        />
      )}

      <div className="mt-4 flex min-h-[5.5rem] flex-1 items-start justify-between gap-4 border-t border-border-light pt-3.5 text-left">
        <div className="min-w-0">
          <p className="editorial-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-gold-ink">
            <span>{event.category}</span>
            <span aria-hidden="true" className="text-border-light-strong">
              &middot;
            </span>
            <span className="text-ink-muted">
              {isPortraitCover ? 'Print Archive' : 'Live Booth'}
            </span>
            {photoCount > 0 ? (
              <>
                <span aria-hidden="true" className="text-border-light-strong">
                  &middot;
                </span>
                <span className="text-ink-muted">
                  {photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}
                </span>
              </>
            ) : null}
          </p>
          <h3 className="mt-1 font-serif text-[1.4rem] font-normal leading-tight text-ink sm:text-[1.5rem]">
            <Link
              to={targetUrl}
              aria-label={`View event gallery for ${event.title}`}
              className="block max-w-full text-left text-inherit no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4"
            >
              <span className="line-clamp-2">{event.title}</span>
            </Link>
          </h3>
          {(formattedDate || event.location) ? (
            <p className="editorial-nums mt-1 font-sans text-xs text-ink-muted">
              {[formattedDate, event.location].filter(Boolean).join(' · ')}
            </p>
          ) : null}
        </div>

        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xs border border-border-light text-ink transition-colors duration-200 group-hover:border-navy group-hover:bg-navy group-hover:text-ivory"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
        </span>
      </div>
    </article>
  );
}
