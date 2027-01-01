import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, ImageOff, X, ZoomIn, ZoomOut } from 'lucide-react';
import { formatEventDate } from '@/components/portfolio/portfolioUtils';
import {
  EASE_OUT,
  LIGHTBOX_SWIPE_DISTANCE_PX,
  SWIPE_VELOCITY_THRESHOLD,
} from '@/lib/motion';
import { cn } from '@/components/ui/cn';

export interface LightboxItem {
  id: string;
  url: string;
  altText: string;
  eventTitle: string;
  category: string;
  eventDate?: string | null;
  width?: number;
  height?: number;
  bookingHref?: string;
  bookingLabel?: string;
}

export interface LightboxProps {
  items: LightboxItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({
  items,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const navSourceRef = useRef<'keyboard' | 'button' | 'swipe' | 'thumb'>('button');
  const directionRef = useRef<1 | -1>(1);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [failedThumbUrls, setFailedThumbUrls] = useState<Record<string, boolean>>({});
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const isOpen =
    currentIndex !== null &&
    items.length > 0 &&
    currentIndex >= 0 &&
    currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;
  const hasMultiple = items.length > 1;
  const hasImageError = currentItem ? Boolean(failedUrls[currentItem.url]) : false;

  const navigateWithMeta = useCallback(
    (
      nextIndex: number,
      source: 'keyboard' | 'button' | 'swipe' | 'thumb',
      direction: 1 | -1,
    ) => {
      navSourceRef.current = source;
      directionRef.current = direction;
      setDragOffsetX(0);
      setIsDragging(false);
      setIsZoomed(false);
      onNavigate(nextIndex);
    },
    [onNavigate],
  );

  // Reset transient zoom/drag whenever modal closes or slide changes externally
  useEffect(() => {
    setIsZoomed(false);
    setDragOffsetX(0);
    setIsDragging(false);
  }, [currentIndex, isOpen]);

  // Keep active desktop filmstrip thumbnail scrolled into view
  useEffect(() => {
    if (!isOpen || currentIndex === null) return;
    const activeThumb = thumbRefs.current[currentIndex];
    if (activeThumb && typeof activeThumb.scrollIntoView === 'function') {
      activeThumb.scrollIntoView({
        behavior: prefersReducedMotion ? 'instant' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [isOpen, currentIndex, prefersReducedMotion]);

  // Preload adjacent slides for snappy navigation
  useEffect(() => {
    if (!isOpen || currentIndex === null || !hasMultiple || typeof Image === 'undefined') {
      return;
    }
    const prevUrl = items[(currentIndex - 1 + items.length) % items.length]?.url;
    const nextUrl = items[(currentIndex + 1) % items.length]?.url;
    [prevUrl, nextUrl].forEach((url) => {
      if (!url) return;
      const preloader = new Image();
      preloader.src = url;
    });
  }, [isOpen, currentIndex, hasMultiple, items]);

  // Save/restore focus, set inert on #root, and lock document scroll while open
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rootEl = document.getElementById('root');
    const rootWasInert = rootEl?.hasAttribute('inert') ?? false;
    if (rootEl) {
      rootEl.setAttribute('inert', '');
    }

    const frameId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      if (rootEl && !rootWasInert) {
        rootEl.removeAttribute('inert');
      }
      previouslyFocusedRef.current?.focus();
    };
  }, [isOpen]);

  // Keyboard navigation (0ms swap on ArrowLeft/ArrowRight) + focus containment
  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (isZoomed) {
          setIsZoomed(false);
          return;
        }
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault();
        const prev = (currentIndex! - 1 + items.length) % items.length;
        navigateWithMeta(prev, 'keyboard', -1);
        return;
      }

      if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault();
        const next = (currentIndex! + 1) % items.length;
        navigateWithMeta(next, 'keyboard', 1);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, hasMultiple, isZoomed, items.length, onClose, navigateWithMeta]);

  const formattedDate = currentItem ? formatEventDate(currentItem.eventDate) : null;

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (isZoomed || !hasMultiple || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: performance.now() };
    setIsDragging(true);
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    if (!start || isZoomed || !hasMultiple || event.touches.length !== 1) {
      return;
    }
    const touch = event.touches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      setDragOffsetX(deltaX);
    }
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setIsDragging(false);

    if (!start || isZoomed || !hasMultiple || currentIndex === null || event.changedTouches.length !== 1) {
      setDragOffsetX(0);
      return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const elapsedMs = Math.max(1, performance.now() - start.time);
    const velocity = Math.abs(deltaX) / elapsedMs;

    const shouldCommit =
      Math.abs(deltaX) > Math.abs(deltaY) &&
      (velocity > SWIPE_VELOCITY_THRESHOLD || Math.abs(deltaX) >= LIGHTBOX_SWIPE_DISTANCE_PX);

    if (!shouldCommit) {
      setDragOffsetX(0);
      return;
    }

    if (deltaX < 0) {
      navigateWithMeta((currentIndex + 1) % items.length, 'swipe', 1);
    } else {
      navigateWithMeta((currentIndex - 1 + items.length) % items.length, 'swipe', -1);
    }
  }

  const isKeyboardNav = navSourceRef.current === 'keyboard';
  const slideInitial =
    prefersReducedMotion || isKeyboardNav
      ? false
      : {
          opacity: 0,
          transform: `translate3d(${directionRef.current * 24}px, 0px, 0px) scale(0.985)`,
        };

  const portalContent = (
    <AnimatePresence>
      {isOpen && currentItem && currentIndex !== null ? (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${currentItem.eventTitle} — Photo viewer`}
          data-surface="dark"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.12 : 0.16, ease: EASE_OUT } }}
          transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex flex-col overscroll-contain bg-navy/[0.97] text-ink-on-dark"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isZoomed) {
              onClose();
            }
          }}
        >
          {/* Live region announcement for screen readers */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Photo {currentIndex + 1} of {items.length}: {currentItem.eventTitle}
          </p>

          {/* Minimal hairline top bar */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-dark px-5 py-3.5 pt-[max(0.875rem,env(safe-area-inset-top,0px))] sm:px-8">
            <div className="min-w-0">
              <p className="truncate font-serif text-lg font-normal text-ink-on-dark sm:text-xl">
                {currentItem.eventTitle}
              </p>
              <p className="editorial-nums mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-sans text-xs text-gold-muted">
                <span>{currentItem.category}</span>
                {formattedDate ? (
                  <>
                    <span aria-hidden="true" className="text-border-dark-gold">
                      &middot;
                    </span>
                    <span>{formattedDate}</span>
                  </>
                ) : null}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
              {currentItem.bookingHref ? (
                <Link
                  to={currentItem.bookingHref}
                  onClick={onClose}
                  className="empress-press hidden min-h-11 items-center gap-1.5 rounded-xs border border-gold bg-gold px-3.5 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:bg-gold-hover md:inline-flex"
                >
                  {currentItem.bookingLabel || 'Request Similar Layout'}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ) : null}

              {hasMultiple ? (
                <span className="editorial-nums font-sans text-xs tracking-[0.14em] text-ink-on-dark-subtle">
                  {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
              ) : null}

              {!hasImageError ? (
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  aria-label={isZoomed ? 'Zoom out photo' : 'Zoom in photo'}
                  aria-pressed={isZoomed}
                  className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
                >
                  {isZoomed ? (
                    <ZoomOut className="h-4.5 w-4.5" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <ZoomIn className="h-4.5 w-4.5" strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              ) : null}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close photo viewer"
                className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center photograph stage — stable height eliminates caption jumps */}
          <div
            className={cn(
              'relative flex min-h-0 flex-1 px-4 py-4 sm:px-20 sm:py-6',
              isZoomed
                ? 'items-start justify-start overflow-auto'
                : 'items-center justify-center overflow-hidden',
            )}
            style={{ touchAction: isZoomed ? 'auto' : 'pan-y pinch-zoom' }}
            onClick={(event) => {
              if (event.target === event.currentTarget && !isZoomed) {
                onClose();
              }
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => {
              touchStartRef.current = null;
              setIsDragging(false);
              setDragOffsetX(0);
            }}
          >
            {hasMultiple ? (
              <button
                type="button"
                onClick={() =>
                  navigateWithMeta((currentIndex - 1 + items.length) % items.length, 'button', -1)
                }
                aria-label="Previous photo"
                className="empress-press absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs border border-border-dark bg-navy-royal/90 text-ink-on-dark hover:border-gold hover:text-gold sm:left-6 sm:inline-flex sm:h-14 sm:w-12"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}

            <div
              className={cn(
                'flex',
                isZoomed
                  ? 'm-auto min-h-full min-w-full items-center justify-center'
                  : 'h-full w-full items-center justify-center',
              )}
              style={{
                transform: dragOffsetX !== 0 ? `translate3d(${dragOffsetX}px, 0px, 0px)` : undefined,
                transition:
                  isDragging || prefersReducedMotion
                    ? 'none'
                    : 'transform 220ms var(--ease-out)',
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget && !isZoomed) {
                  onClose();
                }
              }}
            >
              <motion.figure
                key={currentItem.id}
                initial={slideInitial}
                animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px) scale(1)' }}
                transition={{ duration: prefersReducedMotion || isKeyboardNav ? 0 : 0.22, ease: EASE_OUT }}
                className={cn(
                  'flex flex-col items-center justify-center',
                  isZoomed ? 'm-auto max-w-none p-2' : 'max-h-full max-w-full',
                )}
              >
                {hasImageError ? (
                  <div
                    role="img"
                    aria-label={currentItem.altText}
                    className="flex min-h-[220px] w-[min(86vw,440px)] flex-col items-center justify-center rounded-xs border border-border-dark bg-navy-royal px-6 py-10 text-center"
                  >
                    <ImageOff
                      className="h-8 w-8 text-gold-muted"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <p className="mt-3 font-serif text-lg font-normal text-ink-on-dark">
                      Image unavailable
                    </p>
                    <p className="mt-1 font-sans text-xs text-ink-on-dark-muted">
                      This photograph could not be loaded right now.
                    </p>
                  </div>
                ) : (
                  <img
                    src={currentItem.url}
                    alt={currentItem.altText}
                    width={currentItem.width}
                    height={currentItem.height}
                    fetchPriority="high"
                    decoding="async"
                    onDoubleClick={() => setIsZoomed((prev) => !prev)}
                    onError={() =>
                      setFailedUrls((prev) => ({ ...prev, [currentItem.url]: true }))
                    }
                    className={cn(
                      'rounded-xs object-contain shadow-[var(--shadow-lightbox)]',
                      isZoomed
                        ? 'h-auto w-[170vw] max-w-none cursor-zoom-out sm:w-[135vw]'
                        : hasMultiple
                          ? 'max-h-[60dvh] max-w-[90vw] cursor-zoom-in sm:max-h-[64dvh] sm:max-w-[78vw]'
                          : 'max-h-[68dvh] max-w-[90vw] cursor-zoom-in sm:max-h-[72dvh] sm:max-w-[78vw]',
                    )}
                  />
                )}
              </motion.figure>
            </div>

            {hasMultiple ? (
              <button
                type="button"
                onClick={() =>
                  navigateWithMeta((currentIndex + 1) % items.length, 'button', 1)
                }
                aria-label="Next photo"
                className="empress-press absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs border border-border-dark bg-navy-royal/90 text-ink-on-dark hover:border-gold hover:text-gold sm:right-6 sm:inline-flex sm:h-14 sm:w-12"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Stable anchored caption + thumbnail strip / mobile navigation */}
          <div className="shrink-0 border-t border-border-dark bg-navy px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-8">
            {currentItem.altText ? (
              <p
                aria-hidden="true"
                className="mx-auto line-clamp-2 min-h-[2.25rem] max-w-2xl text-center font-sans text-xs leading-relaxed text-ink-on-dark-muted"
              >
                {currentItem.altText}
              </p>
            ) : null}

            {currentItem.bookingHref ? (
              <div className="mt-2 flex justify-center md:hidden">
                <Link
                  to={currentItem.bookingHref}
                  onClick={onClose}
                  className="empress-press inline-flex min-h-10 items-center gap-1.5 rounded-xs border border-gold bg-gold px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:bg-gold-hover"
                >
                  {currentItem.bookingLabel || 'Request Similar Layout'}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            ) : null}

            {hasMultiple ? (
              <>
                {/* Desktop thumbnail strip */}
                <div
                  aria-label="Slide thumbnails"
                  className="mt-2.5 hidden items-center justify-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden"
                >
                  {items.map((item, idx) => {
                    const isActive = idx === currentIndex;
                    const thumbFailed = Boolean(failedThumbUrls[item.url]);
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          thumbRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() =>
                          navigateWithMeta(idx, 'thumb', idx >= currentIndex ? 1 : -1)
                        }
                        aria-label={`Jump to photo ${idx + 1} of ${items.length}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={cn(
                          'empress-press relative inline-flex h-11 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xs border bg-navy-royal transition-opacity duration-150',
                          isActive
                            ? 'border-gold opacity-100'
                            : 'border-border-dark opacity-55 hover:border-border-dark-gold hover:opacity-90',
                        )}
                      >
                        {thumbFailed ? (
                          <ImageOff
                            className="h-4 w-4 text-ink-on-dark-subtle"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt=""
                            width={48}
                            height={44}
                            loading="lazy"
                            decoding="async"
                            onError={() =>
                              setFailedThumbUrls((prev) => ({ ...prev, [item.url]: true }))
                            }
                            className="h-full w-full object-cover"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile navigation bar */}
                <div className="mt-2.5 flex items-center justify-between sm:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      navigateWithMeta((currentIndex - 1 + items.length) % items.length, 'button', -1)
                    }
                    aria-label="Previous photo"
                    className="empress-press inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-dark px-4 font-sans text-xs uppercase tracking-[0.12em] text-ink-on-dark hover:border-gold hover:text-gold"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigateWithMeta((currentIndex + 1) % items.length, 'button', 1)
                    }
                    aria-label="Next photo"
                    className="empress-press inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-dark px-4 font-sans text-xs uppercase tracking-[0.12em] text-ink-on-dark hover:border-gold hover:text-gold"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(portalContent, document.body) : null;
}
