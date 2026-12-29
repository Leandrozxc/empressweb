import { useEffect, useMemo, useState } from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Lightbox } from '@/components/ui/Lightbox';
import {
  CURATED_DOCUMENTATION_EVENTS,
  FEATURED_SOFT_COPIES,
} from '@/data/curatedGallery';
import { buildSoftCopyLightboxItems } from '@/components/portfolio/portfolioUtils';
import {
  ExperienceAct,
  InvitationAct,
  MemoriesAct,
  OpeningHeroAct,
  PrintsAct,
  StoryProgress,
  StudioServicesAct,
} from '@/components/story';

const heroPhotoModules = import.meta.glob<{ default: string }>(
  '../assets/hero-featured.{jpg,jpeg,png,webp}',
  { eager: true },
);

const HERO_PHOTO_SRC = Object.values(heroPhotoModules)[0]?.default ?? null;

const CURATED_DOC_HIGHLIGHTS = CURATED_DOCUMENTATION_EVENTS.filter(
  (item) => item.isFeatured,
).slice(0, 3);

export function HomePage() {
  const { events, isLoading, error, source, reload } = usePortfolio({
    featuredOnly: true,
    limit: 3,
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'EMPress and Co. — Minimalist Photobooth Studio in Cebu';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const isShowingCurated =
    events.length === 0 &&
    (source === 'unconfigured' || (!isLoading && !error));

  const displayedEvents = useMemo(() => {
    if (events.length > 0) return events.slice(0, 3);
    if (isShowingCurated) {
      return CURATED_DOC_HIGHLIGHTS;
    }
    return [];
  }, [events, isShowingCurated]);

  const moreCuratedEvents = useMemo(() => {
    if (!isShowingCurated) return [];
    const shownIds = new Set(displayedEvents.map((item) => item.id));
    return CURATED_DOCUMENTATION_EVENTS.filter((item) => !shownIds.has(item.id));
  }, [isShowingCurated, displayedEvents]);

  const { items: softCopyLightboxItems, indexById: softCopyIndexById } = useMemo(
    () => buildSoftCopyLightboxItems(FEATURED_SOFT_COPIES),
    [],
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
      <StoryProgress />

      {/* Act 01 — The Opening (Midnight Navy) */}
      <OpeningHeroAct heroPhotoSrc={HERO_PHOTO_SRC} />

      {/* Act 02 — The Experience (Soft White) */}
      <ExperienceAct />

      {/* Act 03 — What's Included (Midnight Navy — surfaced earlier for conversion clarity) */}
      <StudioServicesAct />

      {/* Act 04 — The Prints (Linen Tint) */}
      <PrintsAct
        items={FEATURED_SOFT_COPIES}
        onOpenSoftCopy={handleOpenSoftCopy}
      />

      {/* Act 05 — The Memories (Soft White) */}
      <MemoriesAct
        events={displayedEvents}
        moreEvents={moreCuratedEvents}
        isLoading={isLoading}
        error={error}
        reload={reload}
      />

      {/* Act 06 — The Invitation (Linen Tint — clean contrast against dark Footer) */}
      <InvitationAct />

      <Lightbox
        items={softCopyLightboxItems}
        currentIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
