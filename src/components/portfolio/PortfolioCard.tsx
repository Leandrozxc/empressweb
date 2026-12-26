import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import type { PortfolioEvent } from '@/types';
import { ArchivePlaceholderFrame } from './ArchivePlaceholderFrame';
import { formatEventDate } from './portfolioUtils';

export interface PortfolioCardProps {
  event: PortfolioEvent;
  onOpen: (eventId: string) => void;
  className?: string;
}

export function PortfolioCard({ event, onOpen, className }: PortfolioCardProps) {
  const orderedPhotos = [...event.photos].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const firstPhoto = orderedPhotos[0] ?? null;
  const coverPhotoUrl = event.coverImageUrl || firstPhoto?.url || null;
  const coverAltText = firstPhoto?.altText || event.title;

  const formattedDate = formatEventDate(event.eventDate);
  const photoCount = event.photos.length > 0 ? event.photos.length : coverPhotoUrl ? 1 : 0;
  const isInteractive = Boolean(coverPhotoUrl);

  return (
    <article className={cn('group relative flex flex-col', className)}>
      {isInteractive && coverPhotoUrl ? (
        <div className="relative block aspect-[4/5] w-full overflow-hidden rounded-xs border border-border-light bg-ivory-alt">
          <img
            src={coverPhotoUrl}
            alt={coverAltText}
            loading="lazy"
            decoding="async"
            className="empress-media-zoom h-full w-full object-cover"
          />
          {photoCount > 1 ? (
            <span className="editorial-nums absolute bottom-3 right-3 rounded-xs border border-border-dark-gold bg-navy/90 px-2.5 py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-ink-on-dark">
              {photoCount} Photos
            </span>
          ) : null}
        </div>
      ) : (
        <ArchivePlaceholderFrame
          label={event.title}
          caption="Gallery photographs pending upload."
          aspectClassName="aspect-[4/5]"
        />
      )}

      <div className="mt-4 flex items-start justify-between gap-4 border-t border-border-light pt-3.5 text-left">
        <div className="min-w-0">
          <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-ink">
            {event.category}
          </p>
          <h3 className="mt-1 font-serif text-[1.4rem] font-normal leading-tight text-ink sm:text-[1.55rem]">
            {isInteractive ? (
              <button
                type="button"
                onClick={() => onOpen(event.id)}
                aria-label={`View gallery for ${event.title}`}
                className="block max-w-full cursor-pointer text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-offset-4"
              >
                <span className="block truncate">{event.title}</span>
              </button>
            ) : (
              <span className="block truncate">{event.title}</span>
            )}
          </h3>
          {(formattedDate || event.location) ? (
            <p className="editorial-nums mt-1 font-sans text-xs text-ink-muted">
              {[formattedDate, event.location].filter(Boolean).join(' · ')}
            </p>
          ) : null}
        </div>

        {isInteractive ? (
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xs border border-border-light text-ink transition-colors duration-200 group-hover:border-navy group-hover:bg-navy group-hover:text-ivory"
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </span>
        ) : null}
      </div>
    </article>
  );
}
