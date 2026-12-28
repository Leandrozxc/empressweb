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
  className?: string;
}

export function PortfolioCard({ event, to, className }: PortfolioCardProps) {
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
  const coverWidth = coverPhoto?.width ?? (isPortraitCover ? 933 : 1600);
  const coverHeight = coverPhoto?.height ?? (isPortraitCover ? 1400 : 1280);

  const formattedDate = formatEventDate(event.eventDate);
  const photoCount =
    event.photos.length > 0 ? event.photos.length : coverPhotoUrl ? 1 : 0;
  const targetUrl = to ?? `/portfolio/${event.slug}`;

  return (
    <article className={cn('group relative flex h-full flex-col', className)}>
      {coverPhotoUrl ? (
        <div
          className={cn(
            'relative block aspect-[5/4] w-full overflow-hidden rounded-xs border border-border-light bg-navy',
            isPortraitCover && 'p-3',
          )}
        >
          <GalleryImage
            src={coverPhotoUrl}
            alt={coverAltText}
            width={coverWidth}
            height={coverHeight}
            loading="lazy"
            decoding="async"
            className={cn(
              'empress-media-zoom h-full w-full',
              isPortraitCover ? 'object-contain' : 'object-cover',
            )}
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
      ) : (
        <ArchivePlaceholderFrame
          label={event.title}
          caption="Gallery photographs pending upload."
          aspectClassName="aspect-[5/4]"
        />
      )}

      <div className="mt-4 flex min-h-[5.5rem] flex-1 items-start justify-between gap-4 border-t border-border-light pt-3.5 text-left">
        <div className="min-w-0">
          <p className="editorial-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-ink">
            <span>{event.category}</span>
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
              aria-label={`View event documentation for ${event.title}`}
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
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xs border border-border-light text-ink transition-colors duration-200 group-hover:border-navy group-hover:bg-navy group-hover:text-ivory"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
        </span>
      </div>
    </article>
  );
}
