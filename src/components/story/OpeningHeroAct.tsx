import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { HeroShowcase } from './HeroShowcase';

export interface OpeningHeroActProps {
  heroPhotoSrc: string | null;
}

const HERO_INCLUSIONS = [
  'Canon DSLR & Studio Lighting',
  '5-Hour Session · Unli Prints',
  'Free Custom Strip Design',
  'Instant QR & Timelapse',
] as const;

function HeroScrollParallax({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const photoTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 24px, 0px)'],
  );

  return (
    <motion.div ref={ref} style={{ transform: photoTransform }}>
      {children}
    </motion.div>
  );
}

/**
 * Act 01 — The Opening.
 * Instant-LCP Midnight Navy hero with 5-second clarity (what, why, included, proof)
 * paired with the tactile Scene-&-Cut-Strip Stage carousel.
 */
export function OpeningHeroAct({ heroPhotoSrc }: OpeningHeroActProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      data-surface="dark"
      className="relative flex min-h-[calc(100svh-var(--navbar-height))] items-center overflow-x-clip border-b border-border-dark-gold bg-navy text-ink-on-dark"
    >
      <Container size="wide" className="py-10 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial left copy — instant LCP (never starts at opacity: 0) */}
          <div className="lg:col-span-6">
            <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
              EMPress Photobooth &middot; By EMPress and Co. &middot; Cebu
            </p>

            <h1 className="mt-5 font-serif text-display font-normal text-ink-on-dark">
              Every moment,
              <br />
              <em className="italic text-ink-on-dark">worth keeping.</em>
            </h1>

            <p className="mt-5 max-w-[54ch] font-sans text-lead text-ink-on-dark-muted">
              Studio-lit DSLR portraits, draped fabric backdrops, and a 5-hour
              session with unlimited prints&mdash;packages start at ₱4,000
              (₱3,500 for student events or with crew meals), with custom
              layouts and QR keepsakes included.
            </p>

            <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {HERO_INCLUSIONS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 font-sans text-xs font-medium text-ink-on-dark"
                >
                  <Check
                    className="h-4 w-4 shrink-0 text-gold"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button to="/book" variant="primary" size="lg">
                Check Availability
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
              <Button to="/portfolio" variant="outline-light" size="lg">
                View Portfolio
              </Button>
            </div>

            <p className="mt-6 border-t border-border-dark pt-4 font-sans text-xs text-ink-on-dark-subtle">
              10 curated Cebu celebrations across university galas, debuts, alumni homecomings, and private gatherings.
            </p>
          </div>

          {/* Right dual-proof event scene & cut print strip showcase */}
          <div className="lg:col-span-6">
            {prefersReducedMotion ? (
              <HeroShowcase heroPhotoSrc={heroPhotoSrc} />
            ) : (
              <HeroScrollParallax>
                <HeroShowcase heroPhotoSrc={heroPhotoSrc} />
              </HeroScrollParallax>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
