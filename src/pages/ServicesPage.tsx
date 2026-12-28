import { useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { PrintFormat, ServiceAddon, ServiceOffering } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PrintStripDiagram } from '@/components/services/PrintStripDiagram';

const PRINT_FORMATS: ReadonlyArray<PrintFormat & { diagram: '1x4' | '2x8' | '4x6' }> = [
  {
    id: '1x4',
    label: '1×4 Print Strip',
    dimensions: '1×4 VERTICAL CUT STRIP',
    description:
      'A sleek single vertical strip—produced by cutting a 2×8 twin sheet into two keepsakes—tailored for minimalist event favors.',
    notes: 'Borderless options and custom header/footer layouts available.',
    diagram: '1x4',
  },
  {
    id: '2x8',
    label: '2×8 Twin Sheet',
    dimensions: '2×8 CUT TO TWO 1×4 STRIPS',
    description:
      'Our default photobooth print sheet designed for effortless sharing: one 2×8 sheet cleanly cut into two matching 1×4 strips.',
    notes: 'Custom layout typography aligned to your occasion; other sizes available upon request.',
    diagram: '2x8',
  },
  {
    id: '4x6',
    label: '4×6 Landscape Card',
    dimensions: '4×6 HORIZONTAL FORMAT',
    description:
      'A generous horizontal keepsake card ideal for group portraits, milestone debuts, and custom collage layouts.',
    notes: 'Custom event designs and adjustments available before event day.',
    diagram: '4x6',
  },
];

const VERIFIED_OFFERINGS: readonly ServiceOffering[] = [
  {
    id: 'print-strips',
    title: 'Unlimited Start-to-End Photobooth Coverage',
    summary:
      'Service runs from the start to the end of your event with unlimited photos—defaulting to 2×8 sheets cut into 1×4 strips, 4×6 landscape cards, or borderless/custom-requested formats.',
    details: [
      'Service lasts from the start to the end of your event',
      'Unlimited photos taken throughout your gathering',
      'Default 2×8 (cut to 1×4) strips & 4×6 landscape cards, plus custom requests',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
  {
    id: 'qr-timelapse',
    title: 'QR Timelapse & Soft Copies Included',
    summary:
      'Included in every package: guests scan a QR code right after their session to save both their digital soft copies and session timelapse immediately.',
    details: [
      'Included in every EMPress Photobooth package',
      'Direct QR-based download workflow for guests',
      'Digital soft copies and session timelapse video access',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
  {
    id: 'custom-frames',
    title: 'Custom Strip Design & Adjustments',
    summary:
      'Send the required elements for your event strip and our team creates the design for you—sending the draft once ready and welcoming adjustments while there is still time.',
    details: [
      'Coordinated around your event title, date, palette, or organization mark',
      'Share your required design elements after booking',
      'Revisions accommodated before event day while time permits',
    ],
    rateLabel: 'Available upon inquiry',
    isVerified: true,
  },
];

const ADDONS: readonly ServiceAddon[] = [
  {
    id: 'limited-props',
    title: 'Curated Props (Limited Selection)',
    description:
      'We keep a limited collection of fun props for guests who want them. Let us know when booking your appointment if you would like props prepared.',
    availabilityNote: 'Limited supply — request upon appointment',
  },
  {
    id: 'bespoke-formats',
    title: 'Custom Formats & Bespoke Layouts',
    description:
      'Need something beyond our default 2×8 (1×4 cut) strips or 4×6 landscape cards? Tell us your preferred layout, borderless style, or organization branding.',
    availabilityNote: 'Share requirements during inquiry',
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
            Offered through EMPress Photobooth under EMPress and Co.—unlimited
            start-to-end event coverage, default 2×8 (1×4 cut) and 4×6 print
            formats, QR timelapse and soft copies in every package, and custom
            strip designs quoted personally in Cebu.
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
              description="Geometric proportions illustrating our default physical print formats. Borderless strips and other custom sizes can also be requested."
              theme="light"
            />
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-3 lg:gap-10">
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
