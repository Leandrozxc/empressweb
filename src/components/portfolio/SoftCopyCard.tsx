import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import type { CuratedSoftCopyItem } from '@/data/curatedGallery';
import { ArchivePlaceholderFrame } from './ArchivePlaceholderFrame';
import { GalleryImage } from './GalleryImage';
import { buildLayoutInquiryHref } from './portfolioUtils';

export interface SoftCopyCardProps {
  item: CuratedSoftCopyItem;
  onOpen: (id: string) => void;
  className?: string;
}

export function SoftCopyCard({ item, onOpen, className }: SoftCopyCardProps) {
  const isLandscape = item.orientation === 'landscape';

  return (
    <article className={cn('group empress-card-press flex flex-col', className)}>
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-xs border border-border-light bg-ivory p-2 shadow-[var(--shadow-print)]',
          isLandscape ? 'aspect-[3/2]' : 'aspect-[2/3]',
        )}
      >
        <button
          type="button"
          onClick={() => onOpen(item.id)}
          aria-label={`View ${item.printFormat} from ${item.eventTitle}`}
          className="block h-full w-full cursor-pointer focus-visible:outline-offset-2"
        >
          <GalleryImage
            src={item.url}
            alt={item.altText}
            width={item.width}
            height={item.height}
            loading="lazy"
            decoding="async"
            className="empress-media-zoom h-full w-full object-contain"
            fallback={
              <ArchivePlaceholderFrame
                label={item.eventTitle}
                caption="Print preview temporarily unavailable."
                aspectClassName={isLandscape ? 'aspect-[3/2]' : 'aspect-[2/3]'}
                className="rounded-none border-0"
              />
            }
          />
        </button>
      </div>

      <div className="mt-3.5 border-t border-border-light pt-3 text-left">
        <p className="editorial-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-gold-ink">
          <span>{item.printFormat}</span>
          <span aria-hidden="true" className="text-border-light-strong">
            &middot;
          </span>
          <span className="text-ink-muted">{item.category}</span>
        </p>
        <h3 className="mt-1 font-serif text-[1.15rem] font-normal leading-snug text-ink sm:text-[1.25rem]">
          <button
            type="button"
            onClick={() => onOpen(item.id)}
            className="block max-w-full cursor-pointer text-left hover:text-gold-ink focus-visible:outline-offset-4"
          >
            <span className="line-clamp-2">{item.eventTitle}</span>
          </button>
        </h3>
        <Link
          to={buildLayoutInquiryHref(item)}
          className="mt-2 inline-flex min-h-9 items-center gap-1 font-sans text-xs font-medium uppercase tracking-[0.1em] text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline"
        >
          Request similar layout
          <ArrowRight className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
