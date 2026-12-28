import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { formatEventDate } from '@/components/portfolio/portfolioUtils';
import { cn } from '@/components/ui/cn';

export interface LightboxItem {
  id: string;
  url: string;
  altText: string;
  eventTitle: string;
  category: string;
  eventDate?: string | null;
}

export interface LightboxProps {
  items: LightboxItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const SWIPE_THRESHOLD_PX = 45;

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
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const isOpen = currentIndex !== null && items.length > 0 && currentIndex >= 0 && currentIndex < items.length;
  const currentItem = isOpen ? items[currentIndex] : null;
  const hasMultiple = items.length > 1;
  const hasImageError = currentItem ? failedUrl === currentItem.url : false;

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

    // Focus close control once mounted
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

  // Keyboard navigation + basic Tab focus containment inside modal
  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft' && hasMultiple) {
        event.preventDefault();
        const prev = (currentIndex! - 1 + items.length) % items.length;
        onNavigate(prev);
        return;
      }

      if (event.key === 'ArrowRight' && hasMultiple) {
        event.preventDefault();
        const next = (currentIndex! + 1) % items.length;
        onNavigate(next);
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
  }, [isOpen, currentIndex, hasMultiple, items.length, onClose, onNavigate]);

  const formattedDate = currentItem ? formatEventDate(currentItem.eventDate) : null;

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !hasMultiple || currentIndex === null || event.changedTouches.length !== 1) {
      return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX || Math.abs(deltaX) <= Math.abs(deltaY)) {
      return;
    }
    if (deltaX < 0) {
      onNavigate((currentIndex + 1) % items.length);
    } else {
      onNavigate((currentIndex - 1 + items.length) % items.length);
    }
  }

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
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.22, ease: EASE_OUT }}
          className="fixed inset-0 z-50 flex flex-col bg-navy/[0.97] text-ink-on-dark"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          {/* Live region announcement for screen readers */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Photo {currentIndex + 1} of {items.length}: {currentItem.eventTitle}
          </p>

          {/* Minimal hairline top bar */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-dark px-5 py-4 sm:px-8">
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

            <div className="flex shrink-0 items-center gap-4">
              {hasMultiple ? (
                <span className="editorial-nums font-sans text-xs tracking-[0.14em] text-ink-on-dark-subtle">
                  {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>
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

          {/* Center photograph stage */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-5 sm:px-16 sm:py-8"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                onClose();
              }
            }}
          >
            {hasMultiple ? (
              <button
                type="button"
                onClick={() =>
                  onNavigate((currentIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous photo"
                className={cn(
                  'empress-press absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs border border-border-dark bg-navy-royal/90 text-ink-on-dark hover:border-gold hover:text-gold sm:left-6 sm:inline-flex sm:h-11 sm:w-11',
                )}
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}

            <motion.figure
              key={currentItem.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'scale(0.96)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'scale(1)' }
              }
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.24, ease: EASE_OUT }}
              className="flex min-h-0 max-h-full max-w-full flex-col items-center justify-center"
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
                  decoding="async"
                  onError={() => setFailedUrl(currentItem.url)}
                  className="max-h-[70dvh] max-w-[90vw] rounded-xs object-contain shadow-[var(--shadow-lightbox)] sm:max-h-[76dvh] sm:max-w-[82vw]"
                />
              )}
              {currentItem.altText ? (
                <figcaption
                  aria-hidden="true"
                  className="mt-3 max-w-xl text-center font-sans text-xs text-ink-on-dark-muted"
                >
                  {currentItem.altText}
                </figcaption>
              ) : null}
            </motion.figure>

            {hasMultiple ? (
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % items.length)}
                aria-label="Next photo"
                className={cn(
                  'empress-press absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs border border-border-dark bg-navy-royal/90 text-ink-on-dark hover:border-gold hover:text-gold sm:right-6 sm:inline-flex sm:h-11 sm:w-11',
                )}
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Mobile navigation bar */}
          {hasMultiple ? (
            <div className="flex shrink-0 items-center justify-between border-t border-border-dark px-5 py-3 sm:hidden">
              <button
                type="button"
                onClick={() =>
                  onNavigate((currentIndex - 1 + items.length) % items.length)
                }
                aria-label="Previous photo"
                className="empress-press inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-dark px-4 font-sans text-xs uppercase tracking-[0.12em] text-ink-on-dark hover:border-gold hover:text-gold"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % items.length)}
                aria-label="Next photo"
                className="empress-press inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-dark px-4 font-sans text-xs uppercase tracking-[0.12em] text-ink-on-dark hover:border-gold hover:text-gold"
              >
                Next
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(portalContent, document.body) : null;
}
