import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { CURATED_SOFT_COPIES } from '@/data/curatedGallery';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

export interface MemoryOrbitProps {
  heroPhotoSrc?: string | null;
}

type OrbitBreakpoint = 'mobile' | 'tablet' | 'desktop';

interface OrbitConfig {
  stripCount: number;
  rx: number;
  ry: number;
  durationSec: number;
  stripWidth: number;
  stageMinHeightClass: string;
}

interface OrbitStripDef {
  id: string;
  src: string;
  altText: string;
  eventTitle: string;
  to: string;
  width: number;
  height: number;
  isPrimary?: boolean;
}

const ORBIT_CONFIGS: Record<OrbitBreakpoint, OrbitConfig> = {
  desktop: {
    stripCount: 6,
    rx: 150,
    ry: 52,
    durationSec: 58,
    stripWidth: 158,
    stageMinHeightClass: 'min-h-[480px]',
  },
  tablet: {
    stripCount: 5,
    rx: 120,
    ry: 42,
    durationSec: 65,
    stripWidth: 140,
    stageMinHeightClass: 'min-h-[420px]',
  },
  mobile: {
    stripCount: 4,
    rx: 88,
    ry: 30,
    durationSec: 72,
    stripWidth: 112,
    stageMinHeightClass: 'min-h-[340px]',
  },
};

const STRIP_META: ReadonlyArray<{
  id: string;
  to: string;
  fallbackUrl: string;
  fallbackEventTitle: string;
  isPrimary?: boolean;
}> = [
  {
    id: 'uc-tourism-navy-gala-solo-hero',
    to: '/portfolio/uc-tourism-masquerade-ball',
    fallbackUrl: '/gallery/soft-copies/uc-tourism-navy-gala-solo-hero.webp',
    fallbackEventTitle: 'College of Tourism Masquerade Ball',
    isPrimary: true,
  },
  {
    id: 'debut-shanen-gown-portrait-strip',
    to: '/portfolio/shanen-turns-18',
    fallbackUrl: '/gallery/soft-copies/debut-shanen-gown-portrait-strip.webp',
    fallbackEventTitle: 'Shanen Turns 18',
  },
  {
    id: 'shs-crimson-player-squad-strip',
    to: '/portfolio/shs-photobooth-coverage',
    fallbackUrl: '/gallery/soft-copies/shs-crimson-player-squad-strip.webp',
    fallbackEventTitle: 'SHS Photobooth Coverage',
  },
  {
    id: 'pice-cup-colorful-wigs-quartet',
    to: '/portfolio/pice-cup-26-27',
    fallbackUrl: '/gallery/soft-copies/pice-cup-colorful-wigs-quartet.webp',
    fallbackEventTitle: 'PICE Cup 26/27',
  },
  {
    id: 'psych-black-gown-ribbon-strip',
    to: '/portfolio/psychology-enchanted-reverie',
    fallbackUrl: '/gallery/soft-copies/psych-black-gown-ribbon-strip.webp',
    fallbackEventTitle: 'Psychology Enchanted Reverie',
  },
  {
    id: 'kff-homecoming-white-group-strip',
    to: '/portfolio/kff-foundation-29th-anniversary',
    fallbackUrl: '/gallery/soft-copies/kff-homecoming-white-group-strip.webp',
    fallbackEventTitle: 'KFF Foundation 29th Anniversary',
  },
];

const CURATED_BY_ID = new Map(CURATED_SOFT_COPIES.map((item) => [item.id, item]));

const STATIC_STEP_OFFSETS = [
  'translate-y-0',
  'sm:translate-y-5 translate-y-3',
  'sm:-translate-y-2 translate-y-0',
  'sm:translate-y-4 translate-y-3',
  'sm:-translate-y-1 translate-y-0',
  'sm:translate-y-6 translate-y-3',
] as const;

function getInitialBreakpoint(): OrbitBreakpoint {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'mobile';
  }
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop';
  if (window.matchMedia('(min-width: 640px)').matches) return 'tablet';
  return 'mobile';
}

function useOrbitBreakpoint(): OrbitBreakpoint {
  const [breakpoint, setBreakpoint] = useState<OrbitBreakpoint>(getInitialBreakpoint);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const tabletQuery = window.matchMedia('(min-width: 640px)');

    const update = () => {
      if (desktopQuery.matches) {
        setBreakpoint('desktop');
      } else if (tabletQuery.matches) {
        setBreakpoint('tablet');
      } else {
        setBreakpoint('mobile');
      }
    };

    update();
    desktopQuery.addEventListener('change', update);
    tabletQuery.addEventListener('change', update);

    return () => {
      desktopQuery.removeEventListener('change', update);
      tabletQuery.removeEventListener('change', update);
    };
  }, []);

  return breakpoint;
}

function buildOrbitStrips(heroPhotoSrc?: string | null): OrbitStripDef[] {
  return STRIP_META.map((meta) => {
    const curated = CURATED_BY_ID.get(meta.id);
    const src = meta.isPrimary
      ? (heroPhotoSrc ?? curated?.url ?? meta.fallbackUrl)
      : (curated?.url ?? meta.fallbackUrl);

    return {
      id: meta.id,
      src,
      altText: curated?.altText ?? `${meta.fallbackEventTitle} photobooth strip`,
      eventTitle: curated?.eventTitle ?? meta.fallbackEventTitle,
      to: meta.to,
      width: curated?.width ?? 933,
      height: curated?.height ?? 1400,
      isPrimary: meta.isPrimary,
    };
  });
}

interface OrbitStripProps {
  strip: OrbitStripDef;
  index: number;
  total: number;
  orbitAngle: MotionValue<number>;
  rx: number;
  ry: number;
  stripWidth: number;
  onImageError: (id: string) => void;
  onHoverChange: (id: string, hovered: boolean) => void;
  onFocusChange: (id: string, focused: boolean) => void;
}

function OrbitStrip({
  strip,
  index,
  total,
  orbitAngle,
  rx,
  ry,
  stripWidth,
  onImageError,
  onHoverChange,
  onFocusChange,
}: OrbitStripProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isElevated = isHovered || isFocused;
  const phase = (index / total) * Math.PI * 2;

  const transform = useTransform(orbitAngle, (angle) => {
    const theta = angle + phase;
    const x = Math.cos(theta) * rx;
    const y = Math.sin(theta) * ry + Math.sin(theta * 2 + index) * 4;
    const d = (Math.sin(theta) + 1) / 2;
    const scale = 0.66 + d * 0.38;
    const rotY = -Math.cos(theta) * 16;
    const rotZ = Math.sin(theta + index * 0.9) * 3.5;

    return `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
  });

  const depthOpacity = useTransform(orbitAngle, (angle) => {
    const theta = angle + phase;
    const d = (Math.sin(theta) + 1) / 2;
    return 0.4 + d * 0.6;
  });

  const depthZIndex = useTransform(orbitAngle, (angle) => {
    const theta = angle + phase;
    const d = (Math.sin(theta) + 1) / 2;
    return Math.round(1 + d * 29);
  });

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 will-change-transform"
      style={{
        width: `${stripWidth}px`,
        transform,
        opacity: isElevated ? 1 : depthOpacity,
        zIndex: isElevated ? 50 : depthZIndex,
      }}
    >
      <Link
        to={strip.to}
        aria-label={`View ${strip.eventTitle}`}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            setIsHovered(true);
            onHoverChange(strip.id, true);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') {
            setIsHovered(false);
            onHoverChange(strip.id, false);
          }
        }}
        onFocus={() => {
          setIsFocused(true);
          onFocusChange(strip.id, true);
        }}
        onBlur={() => {
          setIsFocused(false);
          onFocusChange(strip.id, false);
        }}
        className="group relative block aspect-[2/3] w-full overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal p-1.5 transition-[transform,border-color,opacity] duration-300 ease-[var(--ease-out)] hover:scale-[1.06] hover:border-gold focus-visible:scale-[1.06] focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <img
          src={strip.src}
          alt={strip.altText}
          width={strip.width}
          height={strip.height}
          loading={strip.isPrimary ? 'eager' : 'lazy'}
          fetchPriority={strip.isPrimary ? 'high' : undefined}
          decoding={strip.isPrimary ? 'sync' : 'async'}
          onError={() => onImageError(strip.id)}
          className="h-full w-full rounded-xs object-contain"
        />

        <span className="pointer-events-none absolute inset-x-1.5 bottom-1.5 rounded-xs border-t border-border-dark-gold/60 bg-navy/95 px-2 py-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="block truncate font-sans text-[10px] font-medium leading-tight tracking-[0.04em] text-ink-on-dark">
            {strip.eventTitle}
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

/**
 * Specimen plate fallback shown only when every visible photobooth strip fails to load.
 */
function SpecimenPlateFallback() {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-between rounded-xs border border-border-dark-gold bg-navy-royal p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-border-dark pb-4">
        <span className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-gold-muted">
          Print Specimen
        </span>
        <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
          1&times;4 &middot; 2&times;8
        </span>
      </div>

      <div className="grid grid-cols-2 items-center gap-6 py-10 sm:py-12">
        <div className="flex flex-col items-center gap-4">
          <PrintStripDiagram format="1x4" theme="dark" />
          <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
            Single Strip (1&times;4)
          </span>
        </div>
        <div className="flex flex-col items-center gap-4 border-l border-border-dark pl-4">
          <PrintStripDiagram format="2x8" theme="dark" />
          <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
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
          alt="EMPress and Co. emblem"
          className="h-7 w-auto shrink-0 object-contain"
          decoding="async"
        />
      </div>
    </div>
  );
}

/**
 * Cinematic Memory Orbit — suspended 3D elliptical showcase of authentic
 * EMPress and Co. photobooth strips driven by a single continuous MotionValue
 * with zero per-frame React re-renders.
 */
export function MemoryOrbit({ heroPhotoSrc = null }: MemoryOrbitProps) {
  const prefersReducedMotion = useReducedMotion();
  const breakpoint = useOrbitBreakpoint();
  const config = ORBIT_CONFIGS[breakpoint];

  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [isPaused, setIsPaused] = useState(false);

  const isPausedRef = useRef(false);
  const hoveredIdsRef = useRef<Set<string>>(new Set());
  const focusedIdsRef = useRef<Set<string>>(new Set());
  const speedRef = useRef(1);

  // Start at PI/2 so Strip 0 (primary foreground anchor) opens dead center in front.
  const orbitAngle = useMotionValue(Math.PI / 2);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const allStrips = useMemo(() => buildOrbitStrips(heroPhotoSrc), [heroPhotoSrc]);

  const visibleStrips = useMemo(
    () => allStrips.slice(0, config.stripCount),
    [allStrips, config.stripCount],
  );

  const activeStrips = useMemo(
    () => visibleStrips.filter((strip) => !failedIds[strip.id]),
    [visibleStrips, failedIds],
  );

  useEffect(() => {
    const activeIds = new Set(activeStrips.map((strip) => strip.id));
    for (const id of hoveredIdsRef.current) {
      if (!activeIds.has(id)) hoveredIdsRef.current.delete(id);
    }
    for (const id of focusedIdsRef.current) {
      if (!activeIds.has(id)) focusedIdsRef.current.delete(id);
    }
  }, [activeStrips]);

  const handleImageError = (id: string) => {
    hoveredIdsRef.current.delete(id);
    focusedIdsRef.current.delete(id);
    setFailedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const handleHoverChange = (id: string, hovered: boolean) => {
    if (hovered) {
      hoveredIdsRef.current.add(id);
    } else {
      hoveredIdsRef.current.delete(id);
    }
  };

  const handleFocusChange = (id: string, focused: boolean) => {
    if (focused) {
      focusedIdsRef.current.add(id);
    } else {
      focusedIdsRef.current.delete(id);
    }
  };

  useAnimationFrame((_t, delta) => {
    if (prefersReducedMotion || activeStrips.length === 0) return;

    const clampedDelta = Math.min(delta, 64);
    const targetSpeed =
      isPausedRef.current || focusedIdsRef.current.size > 0
        ? 0
        : hoveredIdsRef.current.size > 0
          ? 0.05
          : 1;

    speedRef.current += (targetSpeed - speedRef.current) * Math.min(clampedDelta / 180, 1);

    if (targetSpeed === 0 && speedRef.current < 0.0005) {
      speedRef.current = 0;
      return;
    }

    const angularVelocity = (Math.PI * 2) / config.durationSec;
    orbitAngle.set(
      orbitAngle.get() + (clampedDelta / 1000) * angularVelocity * speedRef.current,
    );
  });

  if (activeStrips.length === 0) {
    return <SpecimenPlateFallback />;
  }

  if (prefersReducedMotion) {
    return (
      <div
        aria-label="Selected EMPress and Co. photobooth keepsake strips"
        className="mx-auto w-full max-w-[460px] pb-6"
      >
        <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4">
          {activeStrips.map((strip, index) => (
            <Link
              key={strip.id}
              to={strip.to}
              aria-label={`View ${strip.eventTitle}`}
              className={`group flex flex-col gap-2 rounded-xs border bg-navy-royal p-1.5 transition-[border-color,opacity] duration-200 hover:border-gold focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                strip.isPrimary ? 'border-gold/70' : 'border-border-dark-gold'
              } ${STATIC_STEP_OFFSETS[index % STATIC_STEP_OFFSETS.length]}`}
            >
              <div className="aspect-[2/3] w-full overflow-hidden rounded-xs">
                <img
                  src={strip.src}
                  alt={strip.altText}
                  width={strip.width}
                  height={strip.height}
                  loading={strip.isPrimary ? 'eager' : 'lazy'}
                  fetchPriority={strip.isPrimary ? 'high' : undefined}
                  decoding={strip.isPrimary ? 'sync' : 'async'}
                  onError={() => handleImageError(strip.id)}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="truncate px-0.5 pb-0.5 font-sans text-[10px] font-medium leading-tight tracking-[0.04em] text-ink-on-dark-muted transition-colors duration-200 group-hover:text-ink-on-dark">
                {strip.eventTitle}
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full">
      <div
        role="region"
        aria-label="Orbiting showcase of EMPress and Co. photobooth strips"
        className={`relative mx-auto w-full ${config.stageMinHeightClass}`}
        style={{ perspective: '1100px' }}
      >
        {/* Ultra-delicate ambient hairline ring indicating the orbital plane */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border-dark-gold/30"
          style={{
            width: `${config.rx * 2}px`,
            height: `${config.ry * 2}px`,
          }}
        />

        {activeStrips.map((strip, index) => (
          <OrbitStrip
            key={strip.id}
            strip={strip}
            index={index}
            total={activeStrips.length}
            orbitAngle={orbitAngle}
            rx={config.rx}
            ry={config.ry}
            stripWidth={config.stripWidth}
            onImageError={handleImageError}
            onHoverChange={handleHoverChange}
            onFocusChange={handleFocusChange}
          />
        ))}
      </div>

      <div className="mt-2 flex justify-center">
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xs border border-border-dark-gold/60 bg-navy-royal/60 px-3.5 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-ink-on-dark-muted transition-[border-color,color,background-color] duration-200 hover:border-gold hover:text-ink-on-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:min-h-9"
        >
          {isPaused ? (
            <Play className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5 text-gold" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>{isPaused ? 'Resume orbit' : 'Pause orbit'}</span>
        </button>
      </div>
    </div>
  );
}
