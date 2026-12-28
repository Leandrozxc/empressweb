import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface OpeningHeroActProps {
  heroPhotoSrc: string | null;
}

/**
 * Act 01 — The Opening.
 * Full-bleed Midnight Navy hero with subtle scroll-linked parallax depth
 * separated from the mount entrance layer so transforms never collide.
 */
export function OpeningHeroAct({ heroPhotoSrc }: OpeningHeroActProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const copyTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 0px, 0px)', 'translate3d(0px, -24px, 0px)'],
  );
  const copyOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.55]);

  const photoTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 0px, 0px) scale(1)', 'translate3d(0px, 36px, 0px) scale(1.035)'],
  );

  const cueOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const cueTransform = useTransform(
    scrollYProgress,
    [0, 0.22],
    ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 8px, 0px)'],
  );

  const heroInitial = prefersReducedMotion
    ? false
    : { opacity: 0, transform: 'translate3d(0px, 12px, 0px)' };
  const heroAnimate = { opacity: 1, transform: 'translate3d(0px, 0px, 0px)' };

  return (
    <section
      ref={heroRef}
      data-surface="dark"
      className="relative flex min-h-[calc(100svh-var(--navbar-height))] items-center overflow-x-clip border-b border-border-dark-gold bg-navy text-ink-on-dark"
    >
      <Container size="wide" className="py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial left copy — outer layer handles scroll drift */}
          <motion.div
            className="lg:col-span-7"
            style={
              prefersReducedMotion
                ? undefined
                : { transform: copyTransform, opacity: copyOpacity }
            }
          >
            <motion.p
              initial={heroInitial}
              animate={heroAnimate}
              transition={{ duration: prefersReducedMotion ? 0.2 : 0.45, ease: EDITORIAL_EASE }}
              className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold"
            >
              Cebu, Philippines
            </motion.p>

            <motion.h1
              initial={heroInitial}
              animate={heroAnimate}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.55,
                delay: prefersReducedMotion ? 0 : 0.05,
                ease: EDITORIAL_EASE,
              }}
              className="mt-6 font-serif text-display font-normal text-ink-on-dark"
            >
              Every moment,
              <br />
              <em className="italic text-ink-on-dark">worth keeping.</em>
            </motion.h1>

            <motion.p
              initial={heroInitial}
              animate={heroAnimate}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.11,
                ease: EDITORIAL_EASE,
              }}
              className="mt-6 max-w-[50ch] font-sans text-lead text-ink-on-dark-muted"
            >
              Minimalist photobooth prints and instant QR keepsakes crafted
              for celebrations, campus events, and corporate gatherings across
              Cebu.
            </motion.p>

            <motion.div
              initial={heroInitial}
              animate={heroAnimate}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.5,
                delay: prefersReducedMotion ? 0 : 0.16,
                ease: EDITORIAL_EASE,
              }}
              className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
            >
              <Button to="/book" variant="primary" size="lg">
                Inquire Now
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
              <Button to="/portfolio" variant="outline-light" size="lg">
                View Portfolio
              </Button>
            </motion.div>
          </motion.div>

          {/* Right hero photograph or architectural specimen plate */}
          <motion.div
            className="lg:col-span-5"
            style={prefersReducedMotion ? undefined : { transform: photoTransform }}
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, transform: 'translate3d(0px, 16px, 0px)' }
              }
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.62,
                delay: prefersReducedMotion ? 0 : 0.12,
                ease: EDITORIAL_EASE,
              }}
            >
              {heroPhotoSrc && !heroImageFailed ? (
                <div className="relative mx-auto aspect-[2/3] w-full max-w-[340px] overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal p-2 sm:max-w-[380px] sm:p-2.5 lg:max-w-[400px]">
                  <img
                    src={heroPhotoSrc}
                    alt="Dual 2×6 photobooth strip from College of Tourism Masquerade Ball showing a smiling guest in a black asymmetric evening gown inside a midnight navy and gold ornate frame."
                    width={1067}
                    height={1600}
                    loading="eager"
                    fetchPriority="high"
                    onError={() => setHeroImageFailed(true)}
                    className="h-full w-full rounded-xs object-contain"
                  />
                </div>
              ) : (
                <div className="mx-auto flex max-w-md flex-col justify-between rounded-xs border border-border-dark-gold bg-navy-royal p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-border-dark pb-4">
                    <span className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-gold-muted">
                      Print Specimen
                    </span>
                    <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
                      1&times;4 &middot; 2&times;6
                    </span>
                  </div>

                  <div className="grid grid-cols-2 items-center gap-6 py-10 sm:py-12">
                    <div className="flex flex-col items-center gap-4">
                      <PrintStripDiagram format="1x4" theme="dark" />
                      <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
                        Single Strip
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-4 border-l border-border-dark pl-4">
                      <PrintStripDiagram format="2x6" theme="dark" />
                      <span className="editorial-nums font-sans text-[10px] uppercase tracking-[0.2em] text-ink-on-dark-subtle">
                        Twin Strip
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
              )}
            </motion.div>
          </motion.div>
        </div>
      </Container>

      {!prefersReducedMotion ? (
        <motion.span
          aria-hidden="true"
          style={{ opacity: cueOpacity, transform: cueTransform }}
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
        >
          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-gold-muted">
            Scroll to explore
          </span>
          <span className="block h-5 w-px bg-gold/60" />
        </motion.span>
      ) : null}
    </section>
  );
}
