import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { SoftCopyCard } from '@/components/portfolio/SoftCopyCard';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';
import type { CuratedSoftCopyItem } from '@/data/curatedGallery';

export interface PrintsActProps {
  items: CuratedSoftCopyItem[];
  onOpenSoftCopy: (itemId: string) => void;
}

function useIsTwoColumn(): boolean {
  const [isTwoCol, setIsTwoCol] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(min-width: 640px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = (event: MediaQueryListEvent) => setIsTwoCol(event.matches);

    setIsTwoCol(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isTwoCol;
}

function ParallaxPrintsGrid({
  items,
  onOpenSoftCopy,
}: PrintsActProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const colZeroTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, 16px, 0px)', 'translate3d(0px, -10px, 0px)'],
  );
  const colOneTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['translate3d(0px, -16px, 0px)', 'translate3d(0px, 10px, 0px)'],
  );

  const colZeroItems = items.filter((_, idx) => idx % 2 === 0);
  const colOneItems = items.filter((_, idx) => idx % 2 === 1);

  return (
    <div ref={sectionRef} className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:gap-8">
      <motion.div className="flex flex-col gap-8" style={{ transform: colZeroTransform }}>
        {colZeroItems.map((item, idx) => (
          <Reveal key={item.id} delay={Math.min(idx * 0.05, 0.14)}>
            <SoftCopyCard item={item} onOpen={onOpenSoftCopy} />
          </Reveal>
        ))}
      </motion.div>

      <motion.div className="flex flex-col gap-8 sm:pt-12" style={{ transform: colOneTransform }}>
        {colOneItems.map((item, idx) => (
          <Reveal key={item.id} delay={Math.min(idx * 0.05 + 0.03, 0.18)}>
            <SoftCopyCard item={item} onOpen={onOpenSoftCopy} />
          </Reveal>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Act 04 — The Prints.
 * Sticky editorial left rail pairing the 1×4 and 2×8 (cut to 1×4) PrintStripDiagram
 * pair with a staggered two-column custom print archive grid.
 */
export function PrintsAct({ items, onOpenSoftCopy }: PrintsActProps) {
  const prefersReducedMotion = useReducedMotion();
  const isTwoCol = useIsTwoColumn();
  const enableParallax = isTwoCol && !prefersReducedMotion;
  const colZeroItems = items.filter((_, idx) => idx % 2 === 0);
  const colOneItems = items.filter((_, idx) => idx % 2 === 1);

  return (
    <section className="section-py-lg overflow-x-clip border-b border-border-light bg-ivory-alt text-ink">
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left sticky format specification column */}
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--navbar-height)+3rem)] lg:self-start">
            <Reveal>
              <SectionHeading
                eyebrow="Custom Print Archive"
                title="Print strips & keepsakes."
                description="Default 2×8 twin sheets cut into two 1×4 strips, 4×6 landscape cards, and borderless or custom-requested layouts—paired with QR timelapse and soft copies included in every package."
                theme="light"
              />

              {/* Standard print format specimen pair */}
              <div className="mt-8 rounded-xs border border-border-light bg-ivory p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-border-light pb-3">
                  <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                    Standard Print Formats
                  </span>
                  <span className="editorial-nums font-sans text-xs uppercase tracking-[0.14em] text-ink-muted">
                    1&times;4 &middot; 2&times;8 &middot; 4&times;6
                  </span>
                </div>

                <div className="grid grid-cols-2 items-center gap-3 pt-5 sm:gap-4">
                  <div className="flex flex-col items-center gap-2.5">
                    <PrintStripDiagram format="1x4" theme="light" />
                    <span className="editorial-nums text-center font-sans text-xs uppercase tracking-[0.12em] text-ink-muted">
                      Single Strip
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2.5 border-l border-border-light pl-3 sm:pl-4">
                    <PrintStripDiagram format="2x8" theme="light" />
                    <span className="editorial-nums text-center font-sans text-xs uppercase tracking-[0.12em] text-ink-muted">
                      Twin Sheet (2&times;8 &rarr; 1&times;4)
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-col items-center gap-2.5 border-t border-border-light pt-5">
                  <PrintStripDiagram format="4x6" theme="light" />
                  <span className="editorial-nums text-center font-sans text-xs uppercase tracking-[0.12em] text-ink-muted">
                    Landscape Card (4&times;6)
                  </span>
                </div>
              </div>

              <div className="mt-7">
                <Link
                  to="/portfolio"
                  className="group inline-flex min-h-11 items-center gap-2 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline sm:min-h-9"
                >
                  View Portfolio
                  <ArrowRight
                    className="empress-arrow-nudge h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Right staggered print archive grid */}
          <div className="lg:col-span-7">
            {enableParallax ? (
              <ParallaxPrintsGrid items={items} onOpenSoftCopy={onOpenSoftCopy} />
            ) : (
              <div className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2 lg:gap-8">
                <div className="flex flex-col gap-8">
                  {colZeroItems.map((item) => (
                    <SoftCopyCard key={item.id} item={item} onOpen={onOpenSoftCopy} />
                  ))}
                </div>
                <div className="flex flex-col gap-8 sm:pt-12">
                  {colOneItems.map((item) => (
                    <SoftCopyCard key={item.id} item={item} onOpen={onOpenSoftCopy} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
