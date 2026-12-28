import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowRight, Camera, Frame, QrCode, RotateCw } from 'lucide-react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Lightbox } from '@/components/ui/Lightbox';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  CURATED_DOCUMENTATION_EVENTS,
  FEATURED_SOFT_COPIES,
} from '@/data/curatedGallery';
import { PortfolioCard } from '@/components/portfolio/PortfolioCard';
import { SoftCopyCard } from '@/components/portfolio/SoftCopyCard';
import {
  buildSoftCopyLightboxItems,
} from '@/components/portfolio/portfolioUtils';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

const heroPhotoModules = import.meta.glob<{ default: string }>(
  '../assets/hero-featured.{jpg,jpeg,png,webp}',
  { eager: true },
);

const HERO_PHOTO_SRC = Object.values(heroPhotoModules)[0]?.default ?? null;

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const CURATED_DOC_HIGHLIGHTS = CURATED_DOCUMENTATION_EVENTS.filter(
  (item) => item.isFeatured,
).slice(0, 3);

const CORE_PILLARS = [
  {
    number: '01',
    icon: Camera,
    title: '1×4 & 2×6 Print Formats',
    description:
      'Choose between our vertical 1×4 strip or classic double 2×6 layout—printed cleanly so guests leave with a tangible keepsake.',
  },
  {
    number: '02',
    icon: QrCode,
    title: 'QR Timelapse & Soft Copies',
    description:
      'Instant digital access via QR code lets guests save their session photos and timelapse straight to their phone.',
  },
  {
    number: '03',
    icon: Frame,
    title: 'Custom Organization Frames',
    description:
      'Tailored print frame designs aligned to your celebration palette, organization identity, or event branding.',
  },
] as const;

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const { events, isLoading, error, source, reload } = usePortfolio({
    featuredOnly: true,
    limit: 3,
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'EMPress and Co. — Minimalist Photobooth Studio in Cebu';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const displayedEvents = useMemo(() => {
    if (events.length > 0) return events.slice(0, 3);
    if (
      source === 'unconfigured' ||
      (!isLoading && !error && events.length === 0)
    ) {
      return CURATED_DOC_HIGHLIGHTS;
    }
    return [];
  }, [events, source, isLoading, error]);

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

  const heroInitial = prefersReducedMotion
    ? false
    : { opacity: 0, transform: 'translateY(12px)' };
  const heroAnimate = { opacity: 1, transform: 'translateY(0px)' };

  return (
    <>
      {/* 1. Full-bleed Midnight Navy Hero */}
      <section
        data-surface="dark"
        className="relative flex min-h-[calc(100svh-var(--navbar-height))] items-center overflow-hidden border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide" className="py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Editorial left copy */}
            <div className="lg:col-span-7">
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
            </div>

            {/* Right architectural specimen plate or official hero photo */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, transform: 'translateY(16px)' }
              }
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.62,
                delay: prefersReducedMotion ? 0 : 0.12,
                ease: EDITORIAL_EASE,
              }}
              className="lg:col-span-5"
            >
              {HERO_PHOTO_SRC && !heroImageFailed ? (
                <div className="relative mx-auto aspect-[2/3] w-full max-w-[340px] overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal p-2 sm:max-w-[380px] sm:p-2.5 lg:max-w-[400px]">
                  <img
                    src={HERO_PHOTO_SRC}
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
          </div>
        </Container>
      </section>

      {/* 2. Brand Introduction Band (Soft White) */}
      <section className="section-py-lg border-b border-border-light bg-ivory text-ink">
        <Container size="default">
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

            <Reveal delay={0.08} className="flex flex-col justify-between gap-7 lg:col-span-7 lg:border-l lg:border-border-light lg:pl-12">
              <p className="max-w-[58ch] font-sans text-lead text-ink-secondary">
                EMPress and Co. is a minimalist photobooth studio in Cebu built
                around restraint, clean framing, and keepsakes worth holding
                onto. Rather than cluttering your event with loud props or
                distracting backdrops, we focus on composed layouts, crisp
                prints, and effortless guest sharing.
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
        </Container>
      </section>

      {/* 3. Selected Portfolio Highlights (Linen Tint) */}
      <section className="section-py-md border-b border-border-light bg-ivory-alt text-ink">
        <Container size="wide">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Selected Work"
                title={
                  <>
                    Moments in <em className="italic">print.</em>
                  </>
                }
                description="A curated selection of branded event coverage from real EMPress and Co. celebrations."
                theme="light"
              />
            </Reveal>

            <Reveal delay={0.06}>
              <Link
                to="/portfolio"
                className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline"
              >
                Explore Full Portfolio
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 items-stretch gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {isLoading ? (
              [0, 1, 2].map((slot) => (
                <div
                  key={slot}
                  aria-hidden="true"
                  className="aspect-[5/4] w-full animate-pulse rounded-xs border border-border-light bg-ivory"
                />
              ))
            ) : error && displayedEvents.length === 0 ? (
              <div
                role="alert"
                className="col-span-full mx-auto flex max-w-lg flex-col items-center rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory px-6 py-8 text-center"
              >
                <AlertCircle
                  className="h-5 w-5 text-error-light"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="mt-3 font-serif text-xl font-normal text-ink">
                  Unable to load featured highlights
                </p>
                <p className="mt-1.5 font-sans text-sm text-ink-secondary">
                  {error}
                </p>
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  onClick={reload}
                  className="mt-5"
                >
                  <RotateCw
                    className="h-3.5 w-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  Try Again
                </Button>
              </div>
            ) : (
              displayedEvents.map((event, index) => (
                <Reveal
                  key={event.id}
                  delay={Math.min(index * 0.05, 0.2)}
                  className="h-full"
                >
                  <PortfolioCard event={event} />
                </Reveal>
              ))
            )}
          </div>
        </Container>
      </section>

      {/* 3b. Curated Soft Copies Preview (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="wide">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="Curated Soft Copies"
                title={
                  <>
                    Print strips &amp; <em className="italic">keepsakes.</em>
                  </>
                }
                description="Selected dual 2×6 photostrips showcasing custom framing across campus galas, debuts, and organization gatherings."
                theme="light"
              />
            </Reveal>

            <Reveal delay={0.06}>
              <Link
                to="/portfolio"
                className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink no-underline underline-offset-4 hover:underline"
              >
                Explore Full Gallery
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {FEATURED_SOFT_COPIES.map((item, index) => (
              <Reveal key={item.id} delay={Math.min(index * 0.05, 0.2)}>
                <SoftCopyCard item={item} onOpen={handleOpenSoftCopy} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 4. Services Overview (Midnight Navy) */}
      <section
        data-surface="dark"
        className="section-py-lg border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="default">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading
                eyebrow="What We Offer"
                title={
                  <>
                    Crafted formats, <em className="italic">tailored frames.</em>
                  </>
                }
                theme="dark"
              />
            </Reveal>

            <Reveal delay={0.06}>
              <Link
                to="/services"
                className="group inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold no-underline underline-offset-4 hover:underline"
              >
                View All Services
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid border-t border-border-dark md:grid-cols-3">
            {CORE_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Reveal
                  key={pillar.number}
                  delay={index * 0.06}
                  className={`flex flex-col py-9 md:py-10 ${
                    index > 0
                      ? 'border-t border-border-dark md:border-l md:border-t-0 md:pl-8 lg:pl-10'
                      : ''
                  } ${index < CORE_PILLARS.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="editorial-nums font-sans text-xs font-medium tracking-[0.2em] text-gold-muted">
                      {pillar.number}
                    </span>
                    <Icon
                      className="h-5 w-5 text-gold"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-6 font-serif text-h3 font-normal text-ink-on-dark">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                    {pillar.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 5. Closing Booking CTA Band (Soft White) */}
      <section className="section-py-lg bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <Reveal>
            <SectionHeading
              eyebrow="Reserve Your Date"
              title={
                <>
                  Planning a gathering <em className="italic">in Cebu?</em>
                </>
              }
              description="Share your event date, venue, and preferred format. Every booking begins with a personal availability review—rates are provided upon inquiry."
              theme="light"
              align="center"
            />
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Button to="/book" variant="secondary" size="lg">
                Request a Quote / Book Us
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      <Lightbox
        items={softCopyLightboxItems}
        currentIndex={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
