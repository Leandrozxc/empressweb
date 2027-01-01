import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Clock, MapPin, PlugZap, Sun } from 'lucide-react';
import { OFFICIAL_PRICING } from '@/config/contact';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryImage } from '@/components/portfolio/GalleryImage';

const INCLUDED_FEATURES = [
  {
    title: '5-Hour Photobooth Session & Unli Prints',
    description:
      '5 hours of unlimited physical prints during your event—extendable at +₱500 per extended hour.',
  },
  {
    title: 'Full Equipment & On-Site Support',
    description:
      'Canon DSLR optics, studio LED lighting, draped backdrops, and 3–5 technical on-site personnel depending on availability.',
  },
  {
    title: 'Physical Printed Keepsakes',
    description:
      'Default 2×8 twin sheets cut into two 1×4 strips, 4×6 landscape cards, borderless strips, or custom sizes tucked into clear sleeves.',
  },
  {
    title: 'Layout of Your Choice & Revisions',
    description:
      'Send your required design elements; we send your custom draft ahead of event day with complimentary layout revisions.',
  },
  {
    title: 'Instant Digital Soft Copies',
    description:
      'Included in every package so guests scan once via QR and immediately save their digital photos.',
  },
  {
    title: 'Exclusive Timelapse Video',
    description:
      'Every session captures an exclusive timelapse video delivered alongside guests’ digital soft copies via QR.',
  },
] as const;

const PREFERENTIAL_DISCOUNTS = [
  {
    badge: 'Student & School Events',
    rate: OFFICIAL_PRICING.discountedPackage,
    savings: `${OFFICIAL_PRICING.studentDiscount}`,
    title: 'Student Discount',
    description:
      '₱500 off our standard ₱4,000 package for student, campus, and university organization celebrations.',
  },
  {
    badge: 'Event Meals Included',
    rate: OFFICIAL_PRICING.discountedPackage,
    savings: `${OFFICIAL_PRICING.studentDiscount}`,
    title: 'Crew Meal Option',
    description:
      'We can also do ₱3,500 if our on-site team is included in event meals (when meals are served). Please note: our on-site crew consists of 3–5 personnel depending on availability.',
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
    id: 'faq-pricing',
    question: 'How much is the package, and do you offer discounts or extensions?',
    answer:
      'Our standard package is ₱4,000 for a 5-hour photobooth session with unlimited physical prints, instant digital soft copies, exclusive timelapse video, full equipment & technical on-site support, and a custom layout of your choice. Extended hours are +₱500 per hour. We also offer a ₱500 student discount (₱3,500), and we can do ₱3,500 if our on-site crew is included in event meals (when meals are served). Please note that our on-site personnel consists of 3–5 staff members depending on availability.',
  },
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
      'Yes—QR access for instant digital soft copies and the exclusive timelapse video is included in every booking at no extra fee. A limited selection of curated props is also available upon request when you book.',
  },
  {
    id: 'faq-venue',
    question: 'What does our venue need to prepare?',
    answer:
      'Please reserve an approximately 2.5m × 2.5m level area near your guest flow with one dedicated 220V outlet. Outdoor setups require a covered tent or shaded shelter to protect lighting and printing equipment. For venue gate passes or meal planning, note that our crew consists of 3–5 personnel depending on availability.',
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
    document.title = 'Services — Empress and Co.';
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
            Empress Photobooth &middot; Services &amp; Formats
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Everything included, zero guesswork.
          </h1>
          <p className="mt-4 max-w-[60ch] font-sans text-lead text-ink-on-dark-muted">
            Empress Photobooth&mdash;the flagship studio of Empress and Co. in
            Cebu City&mdash;offers a {OFFICIAL_PRICING.basePackage} 5-hour
            photobooth package (+₱500 per extended hour) with unlimited physical
            prints, instant digital soft copies, exclusive timelapse video, full
            equipment &amp; technical on-site support (3&ndash;5 personnel), and
            a layout of your choice.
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

      {/* Section 2: Package Rate & Preferential Discounts (Linen Tint) */}
      <section id="pricing" className="section-py-md scroll-mt-[var(--navbar-height)] border-b border-border-light bg-ivory-alt text-ink">
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Official Package & Rates"
              title="Transparent, straightforward pricing."
              description="One complete 5-hour package with every inclusion built in, plus preferential rates for student events and bookings that include crew meals."
              theme="light"
            />
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Standard ₱4,000 Package Plate */}
            <Reveal className="lg:col-span-5">
              <div
                data-surface="dark"
                className="flex h-full flex-col justify-between rounded-xs border border-border-dark-gold bg-navy p-7 text-ink-on-dark sm:p-8"
              >
                <div>
                  <p className="font-sans text-eyebrow font-medium uppercase text-gold">
                    Standard Package
                  </p>
                  <p className="editorial-nums mt-4 font-serif text-display font-normal text-ink-on-dark">
                    {OFFICIAL_PRICING.basePackage}
                  </p>
                  <p className="editorial-nums mt-2 font-sans text-sm font-medium text-gold-muted">
                    {OFFICIAL_PRICING.sessionHours} Photobooth Session &middot; Unli Prints
                  </p>
                  <p className="mt-4 border-t border-border-dark pt-4 font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                    Includes physical printed photos, instant digital soft copies,
                    exclusive timelapse video, full equipment &amp; technical
                    on-site support (3&ndash;5 personnel), and custom layout of
                    your choice.
                  </p>
                </div>

                <div className="mt-6 border-t border-border-dark-gold pt-4">
                  <p className="editorial-nums font-sans text-sm font-medium text-gold">
                    + ₱500 every extended hour
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Preferential Discounts */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {PREFERENTIAL_DISCOUNTS.map((option, index) => (
                <Reveal key={option.title} delay={0.05 + index * 0.05}>
                  <div className="flex h-full flex-col justify-between rounded-xs border border-border-light-strong bg-ivory p-6 sm:p-7">
                    <div>
                      <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                        {option.badge}
                      </p>
                      <div className="mt-3 flex items-baseline gap-2.5">
                        <span className="editorial-nums font-serif text-4xl font-normal text-ink">
                          {option.rate}
                        </span>
                        <span className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.12em] text-gold-ink">
                          {option.savings}
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-h3 font-normal text-ink">
                        {option.title}
                      </h3>
                      <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xs border border-border-light-strong bg-ivory px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="font-serif text-xl font-normal text-ink">
                Confirm your date &amp; applicable rate.
              </p>
              <p className="mt-1 font-sans text-xs text-ink-secondary">
                Final rate (including any applicable discount, extended hours, or venue logistics) is confirmed personally upon inquiry. No online payment required; submitting an inquiry does not automatically lock your date.
              </p>
            </div>
            <Button to="/book" variant="primary" size="md" className="shrink-0">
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
          <div className="mt-6 rounded-xs border border-border-light bg-ivory-alt px-5 py-4 font-sans text-xs leading-relaxed text-ink-secondary">
            <strong className="font-medium text-ink">
              On-Site Crew (Gate Pass &amp; Meal Planning):
            </strong>{' '}
            Our technical support team consists of 3&ndash;5 personnel depending
            on availability. If our crew is included in event meals (when
            served), we can offer the ₱3,500 crew-meal rate.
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
