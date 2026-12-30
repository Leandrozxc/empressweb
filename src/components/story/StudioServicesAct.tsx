import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Frame, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/Button';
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
      '5-hour sessions with unlimited physical prints (+₱500 per extended hour). Default 2×8 twin sheets cut into two 1×4 strips, 4×6 landscape cards, borderless strips, or custom requests.',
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
      'Send your required design elements and our team creates your layout—draft sent ahead of your event with complimentary layout revisions.',
  },
] as const;

/**
 * Act 03 — What's Included.
 * Midnight Navy split pairing a clean guest print-proof photograph against the
 * three core pillars — surfaced earlier on `/` for skeptical buyers.
 */
export function StudioServicesAct() {
  return (
    <section
      data-surface="dark"
      className="section-py-lg overflow-x-clip border-b border-border-dark-gold bg-navy text-ink-on-dark"
    >
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column — heading, link, and clean printed-strip moment */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="What's Included"
                title="Crafted formats, tailored frames."
                theme="dark"
              />

              <div className="mt-5">
                <Link
                  to="/services"
                  className="group inline-flex min-h-11 items-center gap-2 py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold no-underline underline-offset-4 hover:underline sm:min-h-9"
                >
                  View All Services
                  <ArrowRight
                    className="empress-arrow-nudge h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Reveal>

            <div className="mt-8 overflow-hidden rounded-xs border border-border-dark-gold bg-navy-royal">
              <div className="relative aspect-[5/4] w-full overflow-hidden">
                <GalleryImage
                  src="/gallery/documentations/doc-shanen-03.webp"
                  alt="Six smiling family and friends dressed in pastel formal outfits posing together against cream drapery, one holding a freshly printed photostrip."
                  width={1600}
                  height={1280}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                  fallbackAspectClassName="aspect-[5/4]"
                  fallbackTheme="dark"
                  fallbackLabel="Guests holding printed keepsake strip"
                />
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
                    delay={index * 0.05}
                    className="grid gap-4 border-b border-border-dark py-8 sm:grid-cols-12 sm:items-start sm:gap-6 sm:py-10"
                  >
                    <div className="flex items-center justify-between sm:col-span-3 sm:flex-col sm:items-start sm:gap-4">
                      <span className="editorial-nums font-sans text-xs font-medium tracking-[0.18em] text-gold-muted">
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

            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-border-dark pt-6 sm:flex-row sm:items-center">
              <p className="editorial-nums font-sans text-xs text-ink-on-dark-muted">
                ₱4,000 for 5 hours (+₱500/hr extension) &middot; ₱500 off for students or ₱3,500 with crew meals (3&ndash;5 personnel) &middot; No online payment required.
              </p>
              <Button to="/book" variant="primary" size="sm">
                Check Availability
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
