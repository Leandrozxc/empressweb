import { useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { PrintFormat, ServiceAddon, ServiceOffering } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';

const PRINT_FORMATS: ReadonlyArray<PrintFormat & { diagram: '1x4' | '2x6' }> = [
  {
    id: '1x4',
    label: '1×4 Print Strip',
    dimensions: '1×4 VERTICAL FORMAT',
    description:
      'A sleek single vertical strip tailored for guests who appreciate minimalist, bookmark-inspired event keepsakes.',
    notes: 'Custom event or organization header/footer available.',
    diagram: '1x4',
  },
  {
    id: '2x6',
    label: '2×6 Print Strip',
    dimensions: '2×6 CLASSIC FORMAT',
    description:
      'Our classic photobooth proportion designed for effortless sharing—often paired as twin strips so moments stay in hand.',
    notes: 'Custom layout typography aligned to your occasion.',
    diagram: '2x6',
  },
];

const VERIFIED_OFFERINGS: readonly ServiceOffering[] = [
  {
    id: 'print-strips',
    title: 'Printed Photobooth Keepsakes',
    summary:
      'On-site instant printing in your choice of verified 1×4 or 2×6 strip layouts, finished with crisp, composed framing.',
    details: [
      'Choice of 1×4 or 2×6 print strip format',
      'Clean, minimalist layout presentation',
      'Additional print copy options available upon request',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
  {
    id: 'qr-timelapse',
    title: 'QR Timelapse & Soft Copies',
    summary:
      'Every session pairs physical prints with seamless digital access so guests can save their photos and session timelapse immediately.',
    details: [
      'Direct QR-based download workflow for guests',
      'High-resolution digital soft copies included',
      'Session timelapse video access for easy sharing',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
  {
    id: 'custom-frames',
    title: 'Custom Organization & Event Frames',
    summary:
      'Bespoke strip designs tailored around your event title, date, celebration colors, or campus/corporate organization mark.',
    details: [
      'Coordinated typography and color palette',
      'Suitable for universities, corporate events, and private celebrations',
      'Final frame artwork approved ahead of event day',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
];

const ADDONS: readonly ServiceAddon[] = [
  {
    id: 'additional-prints',
    title: 'Additional Print Options',
    description:
      'Extra printed copies per session for larger groups, milestone celebrations, or keepsake guestbooks.',
    availabilityNote: 'Confirmed upon inquiry',
  },
  {
    id: 'bespoke-branding',
    title: 'Organization & Branded Frame Layouts',
    description:
      'Dedicated print layouts crafted for student organizations, brand launches, and company gatherings.',
    availabilityNote: 'Share guidelines during inquiry',
  },
];

export function ServicesPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Services — EMPress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <>
      {/* Dark page header */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
            Offerings &amp; Prints
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Thoughtfully crafted <em className="italic">keepsakes.</em>
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            Verified print strip formats, instant QR digital access, and custom
            frame layouts—quoted personally around your event details in Cebu.
          </p>
        </Container>
      </section>

      {/* Print Formats Showcase (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Print Formats"
              title={
                <>
                  Signature strip <em className="italic">proportions.</em>
                </>
              }
              description="Geometric proportions illustrating our two verified physical print strip formats."
              theme="light"
            />
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-10">
            {PRINT_FORMATS.map((format, index) => (
              <Reveal key={format.id} delay={index * 0.06}>
                <article className="flex h-full flex-col rounded-xs border border-border-light bg-ivory-alt p-7 sm:p-9">
                  <div className="flex min-h-[240px] items-center justify-center rounded-xs border border-border-light bg-ivory py-8">
                    <PrintStripDiagram format={format.diagram} theme="light" />
                  </div>

                  <div className="mt-7 flex flex-1 flex-col">
                    <p className="editorial-nums font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-gold-ink">
                      {format.dimensions}
                    </p>
                    <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
                      {format.label}
                    </h3>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                      {format.description}
                    </p>
                    {format.notes ? (
                      <p className="mt-3 font-sans text-xs text-ink-muted">
                        {format.notes}
                      </p>
                    ) : null}

                    <div className="mt-6 flex items-center justify-between border-t border-border-light pt-4">
                      <span className="font-sans text-xs uppercase tracking-[0.14em] text-ink-muted">
                        Rate
                      </span>
                      <span className="font-serif text-base italic text-ink">
                        Available upon inquiry
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Hairline-divided Core Offerings (Linen Tint) */}
      <section className="section-py-md border-b border-border-light bg-ivory-alt text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Core Services"
              title={
                <>
                  Every detail, <em className="italic">considered.</em>
                </>
              }
              theme="light"
            />
          </Reveal>

          <div className="mt-12 border-t border-border-light-strong">
            {VERIFIED_OFFERINGS.map((offering, index) => (
              <Reveal key={offering.id} delay={index * 0.05}>
                <div className="grid gap-6 border-b border-border-light py-9 md:grid-cols-12 md:gap-10 md:py-11">
                  <div className="md:col-span-5">
                    <span className="editorial-nums font-sans text-xs font-medium tracking-[0.2em] text-gold-ink">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
                      {offering.title}
                    </h3>
                    <p className="mt-3 font-serif text-base italic text-gold-ink">
                      {offering.rateLabel}
                    </p>
                  </div>

                  <div className="md:col-span-7">
                    <p className="max-w-[56ch] font-sans text-base leading-relaxed text-ink-secondary">
                      {offering.summary}
                    </p>
                    <ul className="mt-5 flex flex-col gap-2.5">
                      {offering.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 font-sans text-sm text-ink-secondary"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Add-ons band (Midnight Navy) */}
      <section
        data-surface="dark"
        className="section-py-md border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Customizations"
              title={
                <>
                  Tailored to your <em className="italic">occasion.</em>
                </>
              }
              theme="dark"
            />
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-2 md:gap-12">
            {ADDONS.map((addon, index) => (
              <Reveal key={addon.id} delay={index * 0.06}>
                <div className="border-t border-border-dark-gold pt-6">
                  <h3 className="font-serif text-h3 font-normal text-ink-on-dark">
                    {addon.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                    {addon.description}
                  </p>
                  <p className="mt-4 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-gold-muted">
                    {addon.availabilityNote}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Inquiry-first booking note + CTA */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <Reveal>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              Inquiry-First Bookings
            </p>
            <h2 className="mt-4 font-serif text-h2 font-normal text-ink">
              Custom proposals, <em className="italic">no instant checkout.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-[54ch] font-sans text-base leading-relaxed text-ink-secondary">
              Because every gathering has a different guest count, venue, and
              print preference, package rates are shared personally after you
              send an inquiry.
            </p>
            <div className="mt-8">
              <Button to="/book" variant="secondary" size="lg">
                Request Custom Proposal
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
