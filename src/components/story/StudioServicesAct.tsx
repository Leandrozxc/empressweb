import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Camera, Frame, QrCode } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryImage } from '@/components/portfolio/GalleryImage';

const CORE_PILLARS = [
  {
    number: '01',
    icon: Camera,
    title: '2×8 (1×4 Cut) & 4×6 Formats',
    description:
      'Default 2×8 twin sheets cut into two 1×4 strips, 4×6 landscape cards, borderless strips, or custom requests—with unlimited photos from start to end of your event.',
  },
  {
    number: '02',
    icon: QrCode,
    title: 'QR Timelapse & Soft Copies',
    description:
      'Included in every package so guests can scan once and immediately save their digital soft copies and session timelapse.',
  },
  {
    number: '03',
    icon: Frame,
    title: 'Custom Strip Designs & Revisions',
    description:
      'Send your required design elements and our team crafts the strip layout, sharing the draft when ready for adjustments while there is still time before event day.',
  },
] as const;

/**
 * Act 05 — The Studio & Services.
 * Midnight Navy editorial split pairing a real custom-framed print flatlay
 * (with subtle scroll-linked scale settle) against the 3 hairline-divided pillars.
 */
export function StudioServicesAct() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const imageTransform = useTransform(
    scrollYProgress,
    [0, 0.7],
    ['scale(1.06)', 'scale(1)'],
  );

  return (
    <section
      ref={sectionRef}
      data-surface="dark"
      className="section-py-lg overflow-x-clip border-b border-border-dark-gold bg-navy text-ink-on-dark"
    >
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column — heading, link, and verified print-proof visual */}
          <div className="lg:col-span-5">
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

              <div className="mt-6">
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
              </div>
            </Reveal>

            <div className="mt-10 overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal">
              <div className="relative aspect-[5/4] w-full overflow-hidden">
                <motion.div
                  className="h-full w-full"
                  style={prefersReducedMotion ? undefined : { transform: imageTransform }}
                >
                  <GalleryImage
                    src="/gallery/documentations/doc-epsilon-eridani-01.webp"
                    alt="Printed royal-blue and gold custom-framed Epsilon Eridani Fraternity and Sorority keepsake prints fanned out on deep navy fabric."
                    width={1600}
                    height={1280}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    fallbackAspectClassName="aspect-[5/4]"
                    fallbackTheme="dark"
                    fallbackLabel="Custom-framed keepsake prints"
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Right column — sequential hairline-divided service pillars */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="border-t border-border-dark">
              {CORE_PILLARS.map((pillar, index) => {
                const Icon = pillar.icon;
                return (
                  <Reveal
                    key={pillar.number}
                    delay={index * 0.06}
                    className="grid gap-4 border-b border-border-dark py-8 sm:grid-cols-12 sm:items-start sm:gap-6 sm:py-10"
                  >
                    <div className="flex items-center justify-between sm:col-span-3 sm:flex-col sm:items-start sm:gap-4">
                      <span className="editorial-nums font-sans text-xs font-medium tracking-[0.2em] text-gold-muted">
                        {pillar.number}
                      </span>
                      <Icon
                        className="h-5 w-5 text-gold"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="font-serif text-h3 font-normal text-ink-on-dark">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 max-w-[54ch] font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                        {pillar.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
