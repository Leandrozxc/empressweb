import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryImage } from '@/components/portfolio/GalleryImage';

interface ExperienceStage {
  number: string;
  label: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

const EXPERIENCE_STAGES: readonly ExperienceStage[] = [
  {
    number: '01',
    label: 'The Anticipation',
    description:
      'Stepping into composed lighting, clean framing, and a calm studio atmosphere.',
    imageUrl: '/gallery/documentations/doc-shanen-01.webp',
    imageAlt:
      'Solo portrait of the smiling debutante in a tiered pale-blue gown posing beside the tripod-mounted DSLR camera and studio LED light against warm cream drapery.',
  },
  {
    number: '02',
    label: 'The Moment',
    description:
      'Expressive, unhurried poses captured on DSLR as the countdown ticks down.',
    imageUrl: '/gallery/documentations/doc-shs-01.webp',
    imageAlt:
      'Four smiling students posing against white drapery and gold foil fringe while the foreground laptop displays a live Camera Booth countdown at 2.',
  },
  {
    number: '03',
    label: 'The Selection',
    description:
      'Guests gather right beside the booth to preview shots and pick their favorite frames.',
    imageUrl: '/gallery/documentations/doc-shs-02.webp',
    imageAlt:
      'Two smiling students leaning in to select their favorite photos on a laptop resting on the booth printer while two staff members assist beside the DSLR camera.',
  },
  {
    number: '04',
    label: 'The Keepsake',
    description:
      'Crisp custom-framed strips printed on the spot—ready to hold, gift, and keep.',
    imageUrl: '/gallery/documentations/doc-em-carnivale-01.webp',
    imageAlt:
      'Stacks of freshly printed Carnivàle-themed photo strips fanned out across a white event table.',
  },
];

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);

    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

interface StageTextProps {
  stage: ExperienceStage;
  index: number;
  progress: MotionValue<number>;
}

function StageTextItem({ stage, index, progress }: StageTextProps) {
  const ranges: ReadonlyArray<{
    input: number[];
    opacity: number[];
    y: string[];
  }> = [
    {
      input: [0, 0.2, 0.34, 1],
      opacity: [1, 1, 0.4, 0.4],
      y: ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.18, 0.32, 0.48, 0.62, 1],
      opacity: [0.4, 0.4, 1, 1, 0.4, 0.4],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.45, 0.59, 0.74, 0.88, 1],
      opacity: [0.4, 0.4, 1, 1, 0.4, 0.4],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.72, 0.86, 1],
      opacity: [0.4, 0.4, 1, 1],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)'],
    },
  ];

  const cfg = ranges[index];
  const opacity = useTransform(progress, cfg.input, cfg.opacity);
  const transform = useTransform(progress, cfg.input, cfg.y);

  return (
    <motion.li style={{ opacity, transform }} className="pl-5">
      <p className="editorial-nums font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
        {stage.number} &middot; {stage.label}
      </p>
      <p className="mt-1 font-sans text-sm leading-relaxed text-ink-secondary">
        {stage.description}
      </p>
    </motion.li>
  );
}

interface StageFrameProps {
  stage: ExperienceStage;
  index: number;
  progress: MotionValue<number>;
}

function StageFrameItem({ stage, index, progress }: StageFrameProps) {
  // Base layer (index 0) remains opaque underneath so crossfades never flash background.
  const opacityRange: Record<number, { input: number[]; output: number[] }> = {
    0: { input: [0, 1], output: [1, 1] },
    1: { input: [0.18, 0.34], output: [0, 1] },
    2: { input: [0.45, 0.61], output: [0, 1] },
    3: { input: [0.72, 0.88], output: [0, 1] },
  };
  const scaleRange: Record<number, { input: number[]; output: string[] }> = {
    0: { input: [0, 0.34], output: ['scale(1.045)', 'scale(1)'] },
    1: { input: [0.18, 0.6], output: ['scale(1.05)', 'scale(1)'] },
    2: { input: [0.45, 0.86], output: ['scale(1.05)', 'scale(1)'] },
    3: { input: [0.72, 1], output: ['scale(1.05)', 'scale(1)'] },
  };

  const opacity = useTransform(progress, opacityRange[index].input, opacityRange[index].output);
  const transform = useTransform(progress, scaleRange[index].input, scaleRange[index].output);

  return (
    <motion.div
      style={{ opacity, transform }}
      className="absolute inset-0"
    >
      <GalleryImage
        src={stage.imageUrl}
        alt={stage.imageAlt}
        width={1600}
        height={1280}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
        fallbackAspectClassName="aspect-[5/4]"
        fallbackLabel={stage.label}
      />
    </motion.div>
  );
}

interface StageCaptionProps {
  stage: ExperienceStage;
  index: number;
  progress: MotionValue<number>;
}

function StageCaptionItem({ stage, index, progress }: StageCaptionProps) {
  const ranges: ReadonlyArray<{
    input: number[];
    opacity: number[];
    y: string[];
  }> = [
    {
      input: [0, 0.18, 0.3, 1],
      opacity: [1, 1, 0, 0],
      y: ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -6px, 0px)', 'translate3d(0px, -6px, 0px)'],
    },
    {
      input: [0, 0.22, 0.32, 0.46, 0.56, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -6px, 0px)', 'translate3d(0px, -6px, 0px)'],
    },
    {
      input: [0, 0.49, 0.59, 0.72, 0.82, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -6px, 0px)', 'translate3d(0px, -6px, 0px)'],
    },
    {
      input: [0, 0.76, 0.86, 1],
      opacity: [0, 0, 1, 1],
      y: ['translate3d(0px, 6px, 0px)', 'translate3d(0px, 6px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)'],
    },
  ];

  const cfg = ranges[index];
  const opacity = useTransform(progress, cfg.input, cfg.opacity);
  const transform = useTransform(progress, cfg.input, cfg.y);

  return (
    <motion.p
      aria-hidden="true"
      style={{ opacity, transform }}
      className="editorial-nums absolute inset-x-0 top-0 flex items-center justify-between font-sans text-[11px] uppercase tracking-[0.2em] text-ink-muted"
    >
      <span className="font-medium text-gold-ink">
        {stage.number} / 04 &middot; {stage.label}
      </span>
      <span className="font-serif text-xs normal-case italic tracking-normal text-ink-secondary">
        Live event documentation
      </span>
    </motion.p>
  );
}

function PinnedExperienceAct() {
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const railTransform = useTransform(
    scrollYProgress,
    (value) => `scaleY(${Math.max(0.12, value)})`,
  );

  return (
    <section
      ref={trackRef}
      className="relative border-b border-border-light bg-ivory text-ink lg:min-h-[260svh]"
    >
      <div className="sticky top-[var(--navbar-height)] lg:flex lg:h-[calc(100svh-var(--navbar-height))] lg:items-center">
        <Container size="wide" className="py-12 lg:py-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left narrative rail */}
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="The Studio"
                title={
                  <>
                    Quiet design for <em className="italic">loud joy.</em>
                  </>
                }
                description="EMPress Photobooth—the founding venture of EMPress and Co. in Cebu—delivers unlimited start-to-end coverage, custom-designed prints, instant QR keepsakes, and optional limited props on request."
                theme="light"
              />

              <div className="relative mt-8">
                {/* Base hairline track */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 top-1 w-px bg-border-light"
                />
                {/* Scroll-linked gold fill rail */}
                <motion.div
                  aria-hidden="true"
                  style={{ transform: railTransform }}
                  className="absolute bottom-1 left-0 top-1 w-px origin-top bg-gold"
                />

                <ol className="flex flex-col gap-5">
                  {EXPERIENCE_STAGES.map((stage, index) => (
                    <StageTextItem
                      key={stage.number}
                      stage={stage}
                      index={index}
                      progress={scrollYProgress}
                    />
                  ))}
                </ol>
              </div>

              <div className="mt-8">
                <Link
                  to="/about"
                  className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline"
                >
                  About Our Studio
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Right crossfading documentation frame */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xs border border-border-light bg-navy">
                {EXPERIENCE_STAGES.map((stage, index) => (
                  <StageFrameItem
                    key={stage.imageUrl}
                    stage={stage}
                    index={index}
                    progress={scrollYProgress}
                  />
                ))}
              </div>

              <div className="relative mt-3 h-7 border-t border-border-light pt-2.5">
                {EXPERIENCE_STAGES.map((stage, index) => (
                  <StageCaptionItem
                    key={`caption-${stage.number}`}
                    stage={stage}
                    index={index}
                    progress={scrollYProgress}
                  />
                ))}
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}

function StackedExperienceAct() {
  return (
    <section className="section-py-lg border-b border-border-light bg-ivory text-ink">
      <Container size="wide">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="The Studio"
              title={
                <>
                  Quiet design for <em className="italic">loud joy.</em>
                </>
              }
              theme="light"
            />
          </Reveal>

          <Reveal
            delay={0.08}
            className="flex flex-col justify-between gap-7 lg:col-span-7 lg:border-l lg:border-border-light lg:pl-12"
          >
            <p className="max-w-[58ch] font-sans text-lead text-ink-secondary">
              EMPress Photobooth—the founding venture of EMPress and Co. in
              Cebu—delivers unlimited start-to-end event coverage,
              custom-designed print layouts, and instant QR soft copies and
              timelapses in every package. A curated, limited selection of props
              is also available upon request when booking your appointment.
            </p>
            <div>
              <Link
                to="/about"
                className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline"
              >
                About Our Studio
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Reveal>
        </div>

        <ol className="mt-14 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
          {EXPERIENCE_STAGES.map((stage, index) => (
            <li key={stage.number} className="flex flex-col">
              <Reveal delay={Math.min(index * 0.05, 0.15)} className="flex h-full flex-col">
                <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xs border border-border-light bg-navy">
                  <GalleryImage
                    src={stage.imageUrl}
                    alt={stage.imageAlt}
                    width={1600}
                    height={1280}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    fallbackAspectClassName="aspect-[5/4]"
                    fallbackLabel={stage.label}
                  />
                </div>
                <div className="mt-4 border-t border-border-light pt-3.5">
                  <p className="editorial-nums font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
                    {stage.number} &middot; {stage.label}
                  </p>
                  <p className="mt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
                    {stage.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/**
 * Act 02 — The Experience.
 * Switches cleanly between the desktop pinned sticky crossfade story and the
 * natural vertical sequence on mobile/tablet, reduced motion, and SSR/jsdom.
 * Each of the 4 unique documentation photographs mounts exactly once.
 */
export function ExperienceAct() {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();

  if (isDesktop && !prefersReducedMotion) {
    return <PinnedExperienceAct />;
  }

  return <StackedExperienceAct />;
}
