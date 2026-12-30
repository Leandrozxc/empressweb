import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Clock, MapPin, PlugZap, Sun } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryImage } from '@/components/portfolio/GalleryImage';

const INCLUDED_FEATURES = [
  {
    title: 'Unlimited Start-to-End Coverage',
    description:
      'Service runs from the start to the end of your event with unlimited photos—no rigid 2-hour cutoff.',
  },
  {
    title: 'Canon DSLR & Studio LED Lighting',
    description:
      'Crisp optical detail and flattering diffused lighting rather than dim webcam booths.',
  },
  {
    title: 'Draped Fabric & Sequin Backdrops',
    description:
      'Composed neutral cream, navy, or sequin backdrops that blend cleanly into formal venues.',
  },
  {
    title: 'Free Custom Strip Design & Revisions',
    description:
      'Send your required design elements; we send your draft ahead of event day with complimentary layout revisions.',
  },
  {
    title: 'Guided Shot Selection & Sleeves',
    description:
      'Guests pick their favorite shots right beside the booth, printed and tucked into clear protective sleeves.',
  },
  {
    title: 'Instant QR Soft Copies & Timelapse',
    description:
      'Included in every booking so guests scan once to save digital photos and their session timelapse video.',
  },
] as const;

const QUOTE_PILLARS = [
  {
    number: '01',
    title: 'What Shapes Your Quote',
    description:
      'Event type, estimated guest count, Cebu venue location, preferred print format (2×8 → 1×4, 4×6, borderless, or custom), and optional prop requests.',
  },
  {
    number: '02',
    title: 'Included at No Extra Charge',
    description:
      'Unlimited start-to-end coverage, custom strip layout design with complimentary revisions before event day, protective print sleeves, and instant QR soft copies & timelapse.',
  },
  {
    number: '03',
    title: 'Inquiry-First Rate Card',
    description:
      'No online payment is collected. Send an inquiry and we confirm date availability and share the applicable rate card or custom quote personally within 24 hours.',
  },
] as const;

const EVENT_SCENARIOS = [
  {
    title: 'Milestones & Birthdays',
    typeParam: 'Birthdays',
    description:
      '18th debuts, landmark birthdays, and intimate family celebrations with custom floral or editorial strip frames.',
  },
  {
    title: 'University Galas & Org Nights',
    typeParam: 'University Events',
    description:
      'High-volume masquerade balls, acquaintance parties, and campus festivals engineered for smooth group pacing.',
  },
  {
    title: 'Corporate Gatherings',
    typeParam: 'Corporate Events',
    description:
      'Anniversaries, alumni homecomings, and branded company events featuring cohesive organization framing.',
  },
  {
    title: 'Weddings & Celebrations',
    typeParam: 'Weddings & Celebrations',
    description:
      'Available for wedding receptions, cocktails, and formal celebrations across Cebu with restrained editorial framing.',
  },
  {
    title: 'Private Parties & Reunions',
    typeParam: 'Private Events',
    description:
      'Community nights, themed celebrations, and private reunions with tailored layouts and optional curated props.',
  },
] as const;

const FAQ_ITEMS = [
  {
    id: 'faq-reservation',
    question: 'Does submitting an inquiry automatically reserve my event date?',
    answer:
      'No. Submitting an inquiry starts an availability check and custom quotation. Your date is only confirmed after our Cebu team reviews availability and finalizes booking details with you directly.',
  },
  {
    id: 'faq-formats',
    question: 'Which print formats are available?',
    answer:
      'Our default format is a 2×8 twin sheet cleanly cut into two 1×4 keepsake strips. We also offer 4×6 landscape keepsake cards, borderless strips, and custom-requested formats mentioned in your inquiry.',
  },
  {
    id: 'faq-design',
    question: 'How does custom strip design and revision work?',
    answer:
      'Once your inquiry moves forward, send us your required design elements, names, colors, or logos. Our team creates your layout, shares the draft ahead of event day, and includes complimentary revisions.',
  },
  {
    id: 'faq-digital-props',
    question: 'Are digital soft copies, timelapse videos, and props included?',
    answer:
      'Yes—QR access for digital soft copies and session timelapses is included in every booking at no extra fee. A limited selection of curated props is also available upon request when you book.',
  },
  {
    id: 'faq-venue',
    question: 'What does our venue need to prepare?',
    answer:
      'Please reserve an approximately 2.5m × 2.5m level area near your guest flow with one dedicated 220V outlet. Outdoor setups require a covered tent or shaded shelter to protect lighting and printing equipment.',
  },
] as const;

const SETUP_REQUIREMENTS = [
  {
    icon: MapPin,
    label: 'Floor Space',
    value: 'Approx. 2.5m × 2.5m level area beside your guest flow.',
  },
  {
    icon: PlugZap,
    label: 'Power Supply',
    value: 'One dedicated 220V outlet near the booth setup.',
  },
  {
    icon: Sun,
    label: 'Outdoor Events',
    value: 'Covered tent or shaded shelter to protect lighting and printing gear.',
  },
  {
    icon: Clock,
    label: 'Setup Lead Time',
    value: 'Our team arrives early to set up and test lighting before event start.',
  },
] as const;

export function ServicesPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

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
            EMPress Photobooth &middot; Services &amp; Formats
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Everything included, zero guesswork.
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            EMPress Photobooth&mdash;the flagship studio of EMPress and Co. in
            Cebu&mdash;delivers unlimited start-to-end coverage, custom-designed
            print strips, and instant QR soft copies and timelapses, custom-quoted
            for your venue and guest count.
          </p>
        </Container>
      </section>

      {/* Section 1: Included in Every Booking (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Baseline Package"
              title="Included in every booking."
              description="No hidden fees for QR downloads, timelapse videos, or custom layout design—every core feature ships standard."
              theme="light"
            />
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {INCLUDED_FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={Math.min(index * 0.04, 0.16)}>
                <div className="flex h-full flex-col rounded-xs border border-border-light bg-ivory-alt p-6">
                  <Check
                    className="h-5 w-5 shrink-0 text-gold-ink"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-serif text-2xl font-normal text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

        </Container>
      </section>

      {/* Section 2: How Quotes & Pricing Work (Linen Tint — zero fabricated prices) */}
      <section className="section-py-md border-b border-border-light bg-ivory-alt text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Pricing & Quotation"
              title="How quotes & pricing work."
              description="Every celebration is custom-quoted rather than locked into a one-size-fits-all tier—so you know what shapes your rate card before inquiring."
              theme="light"
            />
          </Reveal>

          <div className="mt-10 grid border-t border-border-light-strong md:grid-cols-3">
            {QUOTE_PILLARS.map((pillar, index) => (
              <Reveal
                key={pillar.number}
                delay={index * 0.05}
                className={`py-8 ${
                  index > 0
                    ? 'border-t border-border-light md:border-l md:border-t-0 md:pl-8 lg:pl-10'
                    : ''
                } ${index < QUOTE_PILLARS.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
              >
                <span className="editorial-nums font-sans text-xs font-medium tracking-[0.18em] text-gold-ink">
                  {pillar.number}
                </span>
                <h3 className="mt-4 font-serif text-h3 font-normal text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                  {pillar.description}
                </p>
              </Reveal>
            ))}
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-xs border border-border-light-strong bg-ivory px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="font-serif text-xl font-normal text-ink">
                Request your tailored Cebu rate card.
              </p>
              <p className="mt-1 font-sans text-xs text-ink-secondary">
                No online payment required &middot; Inquiries do not automatically lock a date &middot; Reply within 24 hours.
              </p>
            </div>
            <Button to="/book" variant="primary" size="md">
              Check Availability
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>

      {/* Section 3: Real Print Format Specimens (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Print Formats"
              title="Real keepsake specimens."
              description="Our default formats—plus borderless strips and custom sizes available upon request."
              theme="light"
            />
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-10">
            {/* 2×8 Twin Sheet -> Two 1×4 Cut Strips */}
            <Reveal>
              <article className="flex h-full flex-col rounded-xs border border-border-light bg-ivory-alt p-6 sm:p-8">
                <div className="flex min-h-[280px] items-center justify-center gap-5 rounded-xs border border-border-light bg-ivory p-6">
                  <div className="h-[240px] overflow-hidden rounded-xs border border-border-light-strong bg-ivory p-1 shadow-[var(--shadow-print)]">
                    <div className="aspect-[1/3] h-full overflow-hidden">
                      <GalleryImage
                        src="/gallery/soft-copies/uc-tourism-navy-gala-solo-hero.webp"
                        alt="Single cut 1×4 photobooth strip from College of Tourism Masquerade Ball."
                        width={933}
                        height={1400}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-[200%] max-w-none object-cover object-left"
                        fallbackAspectClassName="aspect-[1/3]"
                        fallbackLabel="1×4 Cut Strip"
                      />
                    </div>
                  </div>
                  <div className="h-[240px] overflow-hidden rounded-xs border border-border-light bg-ivory p-1 shadow-[var(--shadow-print)]">
                    <GalleryImage
                      src="/gallery/soft-copies/uc-tourism-navy-gala-solo-hero.webp"
                      alt="Full 2×8 twin sheet containing two identical 1×4 strips before cutting."
                      width={933}
                      height={1400}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-auto object-contain"
                      fallbackAspectClassName="aspect-[2/3]"
                      fallbackLabel="2×8 Twin Sheet"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-1 flex-col">
                  <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                    Default Format &middot; 2&times;8 Cut to Two 1&times;4 Strips
                  </p>
                  <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
                    2&times;8 Twin Sheet (1&times;4 Cut)
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                    Every session prints a crisp 2&times;8 twin sheet, neatly
                    cut down the center into two matching 1&times;4 keepsake
                    strips—ideal for sharing with friends or slipping into a
                    protective sleeve.
                  </p>
                  <p className="mt-3 font-sans text-xs text-ink-muted">
                    Borderless styles and custom event typography available.
                  </p>
                </div>
              </article>
            </Reveal>

            {/* 4×6 Landscape Card */}
            <Reveal delay={0.06}>
              <article className="flex h-full flex-col rounded-xs border border-border-light bg-ivory-alt p-6 sm:p-8">
                <div className="flex min-h-[280px] items-center justify-center rounded-xs border border-border-light bg-ivory p-6">
                  <div className="aspect-[3/2] w-full max-w-[340px] overflow-hidden rounded-xs border border-border-light-strong bg-ivory p-1.5 shadow-[var(--shadow-print)]">
                    <GalleryImage
                      src="/gallery/soft-copies/debut-shanen-fairy-feature-card.webp"
                      alt="Horizontal 4×6 landscape keepsake card featuring custom debut layout and four portraits."
                      width={1400}
                      height={933}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                      fallbackAspectClassName="aspect-[3/2]"
                      fallbackLabel="4×6 Landscape Card"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-1 flex-col">
                  <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                    Horizontal Format &middot; 4&times;6 Card
                  </p>
                  <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
                    4&times;6 Landscape Keepsake Card
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                    A generous horizontal print designed for group portraits,
                    18th debuts, and custom collage frames that showcase event
                    artwork alongside studio shots.
                  </p>
                  <p className="mt-3 font-sans text-xs text-ink-muted">
                    Need another custom size or layout? Mention it in your inquiry.
                  </p>
                </div>
              </article>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Section 3: Event Scenarios & Optional Props (Midnight Navy) */}
      <section
        data-surface="dark"
        className="section-py-md border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Tailored by Occasion"
              title="Built around your event."
              description="Curated props are also available in limited selection—just request them when booking your appointment."
              theme="dark"
            />
          </Reveal>

          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {EVENT_SCENARIOS.map((scenario, index) => (
              <Reveal key={scenario.title} delay={index * 0.05}>
                <div className="flex h-full flex-col justify-between border-t border-border-dark-gold pt-6">
                  <div>
                    <h3 className="font-serif text-h3 font-normal text-ink-on-dark">
                      {scenario.title}
                    </h3>
                    <p className="mt-3 font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                      {scenario.description}
                    </p>
                  </div>
                  <Button
                    to={`/book?type=${encodeURIComponent(scenario.typeParam)}`}
                    variant="outline-light"
                    size="sm"
                    className="mt-6 self-start"
                  >
                    Check Availability
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 border-t border-border-dark pt-6">
            <p className="font-sans text-sm text-ink-on-dark-muted">
              <strong className="font-medium text-gold">Curated Props (Limited Selection):</strong>{' '}
              Novelty glasses, wigs, and themed accents can be prepared upon request when you book your appointment.
            </p>
          </div>
        </Container>
      </section>

      {/* Section 4: Venue & Setup Requirements (Soft White) */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Logistics"
              title="Venue & setup requirements."
              description="Quick checklist so your venue coordinator can prepare a smooth booth area."
              theme="light"
            />
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SETUP_REQUIREMENTS.map((req) => {
              const Icon = req.icon;
              return (
                <div
                  key={req.label}
                  className="rounded-xs border border-border-light bg-ivory-alt p-5"
                >
                  <Icon
                    className="h-5 w-5 text-gold-ink"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink">
                    {req.label}
                  </p>
                  <p className="mt-1.5 font-sans text-sm leading-relaxed text-ink-secondary">
                    {req.value}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Section 5: Frequently Asked Questions (Linen Tint) */}
      <section className="section-py-md border-b border-border-light bg-ivory-alt text-ink">
        <Container size="default">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-4">
              <SectionHeading
                eyebrow="Common Questions"
                title="Before you inquire."
                description="Quick, straightforward answers about our booking process, print formats, and event setup."
                theme="light"
              />
            </Reveal>

            <div className="lg:col-span-8">
              <div className="border-t border-border-light-strong">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  const panelId = `${item.id}-panel`;
                  return (
                    <div key={item.id} className="border-b border-border-light">
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                          className="empress-press flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                        >
                          <span className="font-serif text-xl font-normal text-ink sm:text-2xl">
                            {item.question}
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-gold-ink transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      {isOpen ? (
                        <div
                          id={panelId}
                          role="region"
                          className="pb-5 pr-8 font-sans text-sm leading-relaxed text-ink-secondary"
                        >
                          {item.answer}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Closing CTA band (Soft White contrasting cleanly against dark Footer) */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <Reveal>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              Check Date Availability
            </p>
            <h2 className="mt-4 font-serif text-h2 font-normal text-ink">
              Let&rsquo;s quote your gathering in Cebu.
            </h2>
            <p className="mx-auto mt-4 max-w-[54ch] font-sans text-base leading-relaxed text-ink-secondary">
              Share your event date, venue, and preferred format. We confirm
              availability and rates personally within 24 hours.
            </p>
            <div className="mt-8">
              <Button to="/book" variant="primary" size="lg">
                Check Availability
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
