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
    label: 'The Studio Set',
    description:
      'Stepping into studio LED lighting, draped fabric backdrops, and a clean framing space built for groups and solo portraits.',
    imageUrl: '/gallery/documentations/doc-uc-tourism-01.webp',
    imageAlt:
      'Five formally dressed masquerade ball attendees in white, black, and gold laughing candidly together against softly draped white curtains.',
  },
  {
    number: '02',
    label: 'The Live Countdown',
    description:
      'Unhurried poses captured on a tripod-mounted DSLR as the live countdown screen guides every group.',
    imageUrl: '/gallery/documentations/doc-css-akwe-01.webp',
    imageAlt:
      'Four smiling university event attendees posing in front of a gold patterned curtain while a DSLR camera rig and live Camera Booth countdown screen showing 1 sit in the foreground.',
  },
  {
    number: '03',
    label: 'Guided Shot Selection',
    description:
      'Guests review and pick their favorite frames right beside the booth with friendly on-site operator assistance.',
    imageUrl: '/gallery/documentations/doc-epsilon-eridani-02.webp',
    imageAlt:
      'Two smiling guests in patterned formal attire leaning in as a photobooth operator points to their photos on the selection laptop screen beside the camera and studio flash.',
  },
  {
    number: '04',
    label: 'Sleeved Print Keepsakes',
    description:
      'Custom-framed strips printed on the spot, trimmed cleanly, and slipped into clear protective sleeves.',
    imageUrl: '/gallery/documentations/doc-uc-tourism-03.webp',
    imageAlt:
      "Close-up of a staff member's hands sliding a freshly printed Masquerade Ball photo strip into a clear protective sleeve above a grid paper trimmer.",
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
  // Keep text at full opacity (WCAG AA >= 4.5:1 for Antique Gold Ink #7C6522 on Soft White)
  // and signal the active stage with a gold left marker accent + subtle vertical shift.
  const ranges: ReadonlyArray<{
    input: number[];
    markerOpacity: number[];
    y: string[];
  }> = [
    {
      input: [0, 0.22, 0.3, 1],
      markerOpacity: [1, 1, 0, 0],
      y: ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -1px, 0px)', 'translate3d(0px, -1px, 0px)'],
    },
    {
      input: [0, 0.2, 0.28, 0.48, 0.56, 1],
      markerOpacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 2px, 0px)', 'translate3d(0px, 2px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -1px, 0px)', 'translate3d(0px, -1px, 0px)'],
    },
    {
      input: [0, 0.46, 0.54, 0.72, 0.8, 1],
      markerOpacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 2px, 0px)', 'translate3d(0px, 2px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -1px, 0px)', 'translate3d(0px, -1px, 0px)'],
    },
    {
      input: [0, 0.72, 0.8, 1],
      markerOpacity: [0, 0, 1, 1],
      y: ['translate3d(0px, 2px, 0px)', 'translate3d(0px, 2px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)'],
    },
  ];

  const cfg = ranges[index];
  const markerOpacity = useTransform(progress, cfg.input, cfg.markerOpacity);
  const transform = useTransform(progress, cfg.input, cfg.y);

  return (
    <motion.li style={{ transform }} className="relative pl-5">
      <motion.span
        aria-hidden="true"
        style={{ opacity: markerOpacity }}
        className="absolute bottom-0.5 -left-[0.5px] top-0.5 w-[2px] bg-gold-ink"
      />
      <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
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
  // Tight 0.08 crossfade bands prevent double-exposed faces when pausing mid-scroll.
  const opacityRange: Record<number, { input: number[]; output: number[] }> = {
    0: { input: [0, 1], output: [1, 1] },
    1: { input: [0.22, 0.3], output: [0, 1] },
    2: { input: [0.48, 0.56], output: [0, 1] },
    3: { input: [0.73, 0.81], output: [0, 1] },
  };
  const scaleRange: Record<number, { input: number[]; output: string[] }> = {
    0: { input: [0, 0.3], output: ['scale(1.03)', 'scale(1)'] },
    1: { input: [0.22, 0.45], output: ['scale(1.035)', 'scale(1)'] },
    2: { input: [0.48, 0.72], output: ['scale(1.035)', 'scale(1)'] },
    3: { input: [0.73, 1], output: ['scale(1.035)', 'scale(1)'] },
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
  // Strictly non-overlapping fade-out and fade-in bands prevent stacked caption collisions.
  const ranges: ReadonlyArray<{
    input: number[];
    opacity: number[];
    y: string[];
  }> = [
    {
      input: [0, 0.2, 0.24, 1],
      opacity: [1, 1, 0, 0],
      y: ['translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.25, 0.29, 0.46, 0.5, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 4px, 0px)', 'translate3d(0px, 4px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.51, 0.55, 0.71, 0.75, 1],
      opacity: [0, 0, 1, 1, 0, 0],
      y: ['translate3d(0px, 4px, 0px)', 'translate3d(0px, 4px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, -4px, 0px)', 'translate3d(0px, -4px, 0px)'],
    },
    {
      input: [0, 0.76, 0.8, 1],
      opacity: [0, 0, 1, 1],
      y: ['translate3d(0px, 4px, 0px)', 'translate3d(0px, 4px, 0px)', 'translate3d(0px, 0px, 0px)', 'translate3d(0px, 0px, 0px)'],
    },
  ];

  const cfg = ranges[index];
  const opacity = useTransform(progress, cfg.input, cfg.opacity);
  const transform = useTransform(progress, cfg.input, cfg.y);

  return (
    <motion.p
      aria-hidden="true"
      style={{ opacity, transform }}
      className="editorial-nums absolute inset-x-0 top-0 flex items-center justify-between font-sans text-xs uppercase tracking-[0.14em] text-ink-muted"
    >
      <span className="font-medium text-gold-ink">
        {stage.number} / 04 &middot; {stage.label}
      </span>
      <span className="font-serif text-sm normal-case italic tracking-normal text-ink-secondary">
        On-site event photography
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
      className="relative border-b border-border-light bg-ivory text-ink lg:min-h-[210svh]"
    >
      <div className="sticky top-[var(--navbar-height)] lg:flex lg:h-[calc(100svh-var(--navbar-height))] lg:items-center">
        <Container size="wide" className="py-12 lg:py-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left narrative rail */}
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="The Booth Experience"
                title="From setup to sleeved keepsakes."
                description="DSLR optics, draped fabric backdrops, 5-hour sessions with unlimited prints, full on-site technical support, and instant QR soft copies & timelapse—with limited props available upon request."
                theme="light"
              />

              <div className="relative mt-8">
                <div
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 top-1 w-px bg-border-light"
                />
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

              <div className="mt-7">
                <Link
                  to="/about"
                  className="group inline-flex min-h-11 items-center gap-2 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline sm:min-h-9"
                >
                  About Our Studio
                  <ArrowRight
                    className="empress-arrow-nudge h-4 w-4"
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
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="The Booth Experience"
              title="From setup to sleeved keepsakes."
              theme="light"
            />
          </Reveal>

          <Reveal
            delay={0.06}
            className="flex flex-col justify-between gap-6 lg:col-span-7 lg:border-l lg:border-border-light lg:pl-12"
          >
            <p className="max-w-[58ch] font-sans text-lead text-ink-secondary">
              DSLR optics, studio LED lighting, and draped fabric backdrops
              paired with 5-hour sessions with unlimited prints, full on-site
              technical support (3&ndash;5 personnel), custom strip designs, and
              instant QR soft copies and timelapses in every booking. Limited
              props are available upon request.
            </p>
            <div>
              <Link
                to="/about"
                className="group inline-flex min-h-11 items-center gap-2 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline sm:min-h-9"
              >
                About Our Studio
                <ArrowRight
                  className="empress-arrow-nudge h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </Reveal>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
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
                  <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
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
 * Switches cleanly between the desktop pinned sticky crossfade story (`210svh`)
 * and natural vertical stack on mobile/tablet, reduced motion, and SSR/jsdom.
 */
export function ExperienceAct() {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useIsDesktop();

  if (isDesktop && !prefersReducedMotion) {
    return <PinnedExperienceAct />;
  }

  return <StackedExperienceAct />;
}
