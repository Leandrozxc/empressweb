import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Pause, Play } from 'lucide-react';
import { Lightbox, type LightboxItem } from '@/components/ui/Lightbox';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';
import {
  EASE_OUT,
  HERO_SWIPE_DISTANCE_PX,
  SWIPE_VELOCITY_THRESHOLD,
} from '@/lib/motion';
import { cn } from '@/components/ui/cn';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

export interface HeroShowcaseProps {
  heroPhotoSrc?: string | null;
}

interface HeroSlideDef {
  id: string;
  eventTitle: string;
  category: string;
  formatLabel: string;
  to: string;
  sceneSrc: string;
  sceneAlt: string;
  stripSrc: string;
  stripAlt: string;
  stripType: 'cut-strip' | 'card-4x6';
}

const AUTOPLAY_MS = 5000;

function buildHeroSlides(heroPhotoSrc?: string | null): HeroSlideDef[] {
  return [
    {
      id: 'uc-tourism-masquerade-ball',
      eventTitle: 'College of Tourism Masquerade Ball',
      category: 'University Events',
      formatLabel: '1×4 Cut Strip',
      to: '/portfolio/uc-tourism-masquerade-ball',
      sceneSrc: '/gallery/documentations/doc-uc-tourism-01.webp',
      sceneAlt:
        'Five formally dressed masquerade ball attendees laughing together against softly draped white curtains.',
      stripSrc:
        heroPhotoSrc || '/gallery/soft-copies/uc-tourism-navy-gala-solo-hero.webp',
      stripAlt:
        '2×8 twin photobooth strip from College of Tourism Masquerade Ball in a midnight navy and gold ornate frame.',
      stripType: 'cut-strip',
    },
    {
      id: 'shanen-turns-18',
      eventTitle: 'Shanen Turns 18',
      category: 'Birthdays',
      formatLabel: '4×6 Landscape Card',
      to: '/portfolio/shanen-turns-18',
      sceneSrc: '/gallery/documentations/doc-shanen-02.webp',
      sceneAlt:
        'The debutante holding a pink floral bouquet beside a smiling guest next to the DSLR photobooth camera and studio light.',
      stripSrc: '/gallery/soft-copies/debut-shanen-fairy-feature-card.webp',
      stripAlt:
        'Horizontal 4×6 debut photobooth card featuring a custom fairy-wing layout above four studio portraits.',
      stripType: 'card-4x6',
    },
    {
      id: 'pice-cup-26-27',
      eventTitle: 'PICE Cup 26/27',
      category: 'University Events',
      formatLabel: '1×4 Cut Strip',
      to: '/portfolio/pice-cup-26-27',
      sceneSrc: '/gallery/documentations/doc-picecup-01.webp',
      sceneAlt:
        'A smiling couple posing beside a DSLR camera rig against a patterned cream-and-burgundy curtain.',
      stripSrc: '/gallery/soft-copies/pice-cup-colorful-wigs-quartet.webp',
      stripAlt:
        '2×8 twin photobooth strip of four engineering guests wearing colorful wigs and sunglasses.',
      stripType: 'cut-strip',
    },
    {
      id: 'shs-photobooth-coverage',
      eventTitle: 'Senior High School Gala',
      category: 'University Events',
      formatLabel: '1×4 Cut Strip',
      to: '/portfolio/shs-photobooth-coverage',
      sceneSrc: '/gallery/documentations/doc-shs-01.webp',
      sceneAlt:
        'Four smiling students posing against white drapery and gold foil fringe while the live Camera Booth screen counts down.',
      stripSrc: '/gallery/soft-copies/shs-crimson-player-squad-strip.webp',
      stripAlt:
        '2×8 twin photobooth strip of five smiling friends inside a crimson music-player frame.',
      stripType: 'cut-strip',
    },
  ];
}

function SpecimenPlateFallback() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col justify-between rounded-xs border border-border-dark-gold bg-navy-royal p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-border-dark pb-4">
        <span className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold">
          Print Specimen
        </span>
        <span className="editorial-nums font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-subtle">
          1&times;4 &middot; 2&times;8 &middot; 4&times;6
        </span>
      </div>

      <div className="grid grid-cols-2 items-center gap-6 py-10">
        <div className="flex flex-col items-center gap-3">
          <PrintStripDiagram format="1x4" theme="dark" />
          <span className="editorial-nums font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-subtle">
            Single Strip (1&times;4)
          </span>
        </div>
        <div className="flex flex-col items-center gap-3 border-l border-border-dark pl-4">
          <PrintStripDiagram format="2x8" theme="dark" />
          <span className="editorial-nums font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-subtle">
            Twin Sheet (2&times;8 &rarr; 1&times;4)
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border-dark pt-4">
        <span className="font-serif text-sm italic text-ink-on-dark-muted">
          Tangible prints &amp; QR soft copies
        </span>
        <img
          src={empressSymbol}
          alt="Empress and Co. emblem"
          width={32}
          height={28}
          className="h-7 w-auto shrink-0 object-contain"
          decoding="async"
        />
      </div>
    </div>
  );
}

/**
 * Tactile Scene-&-Cut-Strip Stage — dual-proof editorial hero showcase pairing
 * large 5:4 DSLR event photography with its matching physical cut 1×4 strip
 * or 4×6 landscape card. Tapping previews in Lightbox without leaving `/`.
 */
export function HeroShowcase({ heroPhotoSrc = null }: HeroShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(stageRef, { amount: 0.25 });

  const slides = useMemo(() => buildHeroSlides(heroPhotoSrc), [heroPhotoSrc]);
  const [failedSceneIds, setFailedSceneIds] = useState<Record<string, boolean>>({});
  const [failedStripIds, setFailedStripIds] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const activeSlides = useMemo(
    () => slides.filter((slide) => !failedSceneIds[slide.id]),
    [slides, failedSceneIds],
  );

  const safeIndex =
    activeSlides.length > 0 ? activeIndex % activeSlides.length : 0;
  const currentSlide = activeSlides[safeIndex] ?? null;

  useEffect(() => {
    const handleVisibility = () => {
      setIsPageVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const goToSlide = useCallback(
    (nextIdx: number, dir: 1 | -1, manual = true) => {
      if (activeSlides.length <= 1) return;
      const wrapped = (nextIdx + activeSlides.length) % activeSlides.length;
      setDirection(dir);
      setActiveIndex(wrapped);
      if (manual) {
        setIsPaused(true);
      }
    },
    [activeSlides.length],
  );

  const shouldAutoplay =
    !prefersReducedMotion &&
    !isPaused &&
    !isHoveredOrFocused &&
    !isDragging &&
    isInView &&
    isPageVisible &&
    lightboxIndex === null &&
    activeSlides.length > 1;

  useEffect(() => {
    if (!shouldAutoplay) return;
    const timer = window.setTimeout(() => {
      goToSlide(safeIndex + 1, 1, false);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [shouldAutoplay, safeIndex, goToSlide]);

  // Lightbox items scoped to the current slide (venue scene + full print strip)
  const slideLightboxItems: LightboxItem[] = useMemo(() => {
    if (!currentSlide) return [];
    const items: LightboxItem[] = [
      {
        id: `${currentSlide.id}-scene`,
        url: currentSlide.sceneSrc,
        altText: currentSlide.sceneAlt,
        eventTitle: currentSlide.eventTitle,
        category: `${currentSlide.category} · Live Booth`,
        width: 1600,
        height: 1280,
      },
    ];
    if (!failedStripIds[currentSlide.id]) {
      const stripLightboxLabel =
        currentSlide.stripType === 'cut-strip'
          ? '2×8 Twin Sheet (Cut to 1×4)'
          : currentSlide.formatLabel;
      items.push({
        id: `${currentSlide.id}-strip`,
        url: currentSlide.stripSrc,
        altText: currentSlide.stripAlt,
        eventTitle: currentSlide.eventTitle,
        category: `${currentSlide.category} · ${stripLightboxLabel}`,
        width: currentSlide.stripType === 'card-4x6' ? 1400 : 933,
        height: currentSlide.stripType === 'card-4x6' ? 933 : 1400,
      });
    }
    return items;
  }, [currentSlide, failedStripIds]);

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (activeSlides.length <= 1 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: performance.now() };
    setIsDragging(true);
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    if (!start || activeSlides.length <= 1 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      setDragOffsetX(deltaX * 0.65);
    }
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (!start || activeSlides.length <= 1 || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const elapsedMs = Math.max(1, performance.now() - start.time);
    const velocity = Math.abs(deltaX) / elapsedMs;

    if (
      Math.abs(deltaX) > Math.abs(deltaY) &&
      (velocity > SWIPE_VELOCITY_THRESHOLD || Math.abs(deltaX) >= HERO_SWIPE_DISTANCE_PX)
    ) {
      if (deltaX < 0) {
        goToSlide(safeIndex + 1, 1, true);
      } else {
        goToSlide(safeIndex - 1, -1, true);
      }
    }
  }

  if (activeSlides.length === 0 || !currentSlide) {
    return <SpecimenPlateFallback />;
  }

  const showStripOverlay = !failedStripIds[currentSlide.id];

  return (
    <div
      ref={stageRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Empress Photobooth event and print showcase"
      className="mx-auto w-full max-w-[600px]"
      onKeyDown={(event) => {
        if (activeSlides.length <= 1) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goToSlide(safeIndex - 1, -1, true);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goToSlide(safeIndex + 1, 1, true);
        }
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsHoveredOrFocused(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setIsHoveredOrFocused(false);
      }}
      onFocusCapture={() => setIsHoveredOrFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsHoveredOrFocused(false);
        }
      }}
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Slide {safeIndex + 1} of {activeSlides.length}: {currentSlide.eventTitle} ({currentSlide.formatLabel})
      </p>

      {/* Dual-proof stage: large 5:4 live venue photo + overlapping physical print specimen */}
      <div
        className="relative pb-6 pr-3 sm:pb-8 sm:pr-6"
        style={{ touchAction: 'pan-y pinch-zoom' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartRef.current = null;
          setIsDragging(false);
          setDragOffsetX(0);
        }}
      >
        <div
          className="relative"
          style={{
            transform: dragOffsetX !== 0 ? `translate3d(${dragOffsetX}px, 0px, 0px)` : undefined,
            transition: isDragging ? 'none' : 'transform 220ms var(--ease-out)',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      transform: `translate3d(${direction * 18}px, 0px, 0px)`,
                    }
              }
              animate={{
                opacity: 1,
                transform: 'translate3d(0px, 0px, 0px)',
              }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      transform: `translate3d(${direction * -12}px, 0px, 0px)`,
                    }
              }
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.28, ease: EASE_OUT }}
              className="relative"
            >
              {/* Primary 5:4 live event frame — tap previews in Lightbox */}
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                aria-label={`Preview photos from ${currentSlide.eventTitle}`}
                className="group empress-card-press relative block aspect-[5/4] w-full cursor-pointer overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <img
                  src={currentSlide.sceneSrc}
                  alt={currentSlide.sceneAlt}
                  width={1600}
                  height={1280}
                  loading={safeIndex === 0 ? 'eager' : 'lazy'}
                  fetchPriority={safeIndex === 0 ? 'high' : undefined}
                  decoding="async"
                  onError={() =>
                    setFailedSceneIds((prev) => ({
                      ...prev,
                      [currentSlide.id]: true,
                    }))
                  }
                  className="empress-media-zoom h-full w-full object-cover"
                />

                <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-xs border border-border-dark-gold/70 bg-navy/85 px-2.5 py-1.5 font-sans text-xs font-medium text-ink-on-dark">
                  <Expand className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} aria-hidden="true" />
                  <span className="hidden sm:inline">Preview</span>
                </span>
              </button>

              {/* Overlapping physical print specimen (single cut 1×4 strip OR 4×6 landscape card) */}
              {showStripOverlay ? (
                <div
                  className={cn(
                    'absolute -bottom-5 right-0 z-10 sm:-bottom-7 sm:-right-3',
                    currentSlide.stripType === 'card-4x6'
                      ? 'w-[42%] max-w-[205px] rotate-[1.5deg]'
                      : 'w-[22%] max-w-[116px] rotate-[2deg]',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(1)}
                    aria-label={`Inspect ${currentSlide.formatLabel} from ${currentSlide.eventTitle}`}
                    className={cn(
                      'empress-specimen-lift empress-press block w-full cursor-pointer overflow-hidden rounded-xs border border-gold/80 bg-ivory p-1 shadow-[var(--shadow-print)]',
                      currentSlide.stripType === 'card-4x6'
                        ? 'aspect-[3/2]'
                        : 'aspect-[1/3]',
                    )}
                  >
                    {currentSlide.stripType === 'cut-strip' ? (
                      <span className="block h-full w-full overflow-hidden rounded-[1px]">
                        <img
                          src={currentSlide.stripSrc}
                          alt={currentSlide.stripAlt}
                          width={933}
                          height={1400}
                          loading={safeIndex === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                          onError={() =>
                            setFailedStripIds((prev) => ({
                              ...prev,
                              [currentSlide.id]: true,
                            }))
                          }
                          className="h-full w-[200%] max-w-none object-cover object-left"
                        />
                      </span>
                    ) : (
                      <img
                        src={currentSlide.stripSrc}
                        alt={currentSlide.stripAlt}
                        width={1400}
                        height={933}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedStripIds((prev) => ({
                            ...prev,
                            [currentSlide.id]: true,
                          }))
                        }
                        className="h-full w-full rounded-[1px] object-cover"
                      />
                    )}
                  </button>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Always-visible caption bar + intentional Event Gallery link */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-dark pt-3.5 pr-1 sm:pr-2">
        <div className="min-w-0">
          <p className="editorial-nums flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold">
            <span>
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(activeSlides.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-border-dark-gold">
              &middot;
            </span>
            <span className="text-ink-on-dark-muted">{currentSlide.formatLabel}</span>
          </p>
          <p className="mt-1 truncate font-serif text-xl font-normal text-ink-on-dark">
            {currentSlide.eventTitle}
          </p>
        </div>

        <Link
          to={currentSlide.to}
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold no-underline underline-offset-4 hover:underline sm:min-h-9"
        >
          View Gallery
          <ArrowRight
            className="empress-arrow-nudge h-3.5 w-3.5"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Explicit Prev / Progress Pills / Next / Pause controls */}
      {activeSlides.length > 1 ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-0.5">
            {activeSlides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx, idx >= safeIndex ? 1 : -1, true)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.eventTitle}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="flex min-h-11 cursor-pointer items-center px-2 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  <span
                    className={cn(
                      'relative block h-1 overflow-hidden rounded-xs bg-border-dark transition-[width] duration-200',
                      isActive ? 'w-10' : 'w-4 hover:bg-border-dark-gold',
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        key={`${slide.id}-${shouldAutoplay ? 'play' : 'pause'}`}
                        initial={{ transform: shouldAutoplay ? 'scaleX(0)' : 'scaleX(1)' }}
                        animate={{ transform: 'scaleX(1)' }}
                        transition={{
                          duration: shouldAutoplay ? AUTOPLAY_MS / 1000 : 0.2,
                          ease: shouldAutoplay ? 'linear' : EASE_OUT,
                        }}
                        className="absolute inset-0 origin-left bg-gold"
                      />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume showcase' : 'Pause showcase'}
              className="empress-press inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xs border border-border-dark px-2.5 font-sans text-xs text-ink-on-dark-muted hover:border-gold hover:text-ink-on-dark"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={() => goToSlide(safeIndex - 1, -1, true)}
              aria-label="Previous slide"
              className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => goToSlide(safeIndex + 1, 1, true)}
              aria-label="Next slide"
              className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <Lightbox
        items={slideLightboxItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
