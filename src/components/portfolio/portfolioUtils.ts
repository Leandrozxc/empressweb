import type { LightboxItem } from '@/components/ui/Lightbox';
import type { CuratedSoftCopyItem } from '@/data/curatedGallery';
import type { PortfolioEvent } from '@/types';

export function formatEventDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Flattens all displayable photos across events (falling back to coverImageUrl
 * when an event has a cover photo but empty `photos` array) for the Lightbox.
 */
export function buildLightboxItems(events: PortfolioEvent[]): {
  items: LightboxItem[];
  startIndexByEventId: Record<string, number>;
} {
  const items: LightboxItem[] = [];
  const startIndexByEventId: Record<string, number> = {};

  for (const event of events) {
    if (event.photos.length > 0) {
      startIndexByEventId[event.id] = items.length;
      const ordered = [...event.photos].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      );
      for (const photo of ordered) {
        items.push({
          id: photo.id,
          url: photo.url,
          altText: photo.altText || `${event.title} — ${event.category}`,
          eventTitle: event.title,
          category: event.category,
          eventDate: event.eventDate,
          width: photo.width ?? undefined,
          height: photo.height ?? undefined,
        });
      }
    } else if (event.coverImageUrl) {
      startIndexByEventId[event.id] = items.length;
      items.push({
        id: `${event.id}-cover`,
        url: event.coverImageUrl,
        altText: `${event.title} — ${event.category}`,
        eventTitle: event.title,
        category: event.category,
        eventDate: event.eventDate,
      });
    }
  }

  return { items, startIndexByEventId };
}

export function buildLayoutInquiryHref(item: CuratedSoftCopyItem): string {
  const service = item.printFormat.includes('4×6')
    ? '4×6 Landscape Keepsake Cards'
    : '2×8 Twin Strips (Cut into Two 1×4 Keepsakes)';
  const params = new URLSearchParams({
    type: item.category,
    service,
    ref: `${item.eventTitle} (${item.printFormat})`,
  });
  return `/book?${params.toString()}`;
}

/**
 * Converts curated soft copy items into Lightbox entries with an index lookup.
 */
export function buildSoftCopyLightboxItems(softCopies: CuratedSoftCopyItem[]): {
  items: LightboxItem[];
  indexById: Record<string, number>;
} {
  const indexById: Record<string, number> = {};
  const items: LightboxItem[] = softCopies.map((item, idx) => {
    indexById[item.id] = idx;
    return {
      id: item.id,
      url: item.url,
      altText: item.altText,
      eventTitle: item.eventTitle,
      category: `${item.category} · ${item.printFormat}`,
      eventDate: null,
      width: item.width,
      height: item.height,
      bookingHref: buildLayoutInquiryHref(item),
      bookingLabel: 'Request Similar Layout',
    };
  });

  return { items, indexById };
}
