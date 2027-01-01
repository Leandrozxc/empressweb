import { useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { getContactInfo, OFFICIAL_CONTACT } from '@/config/contact';
import { PORTFOLIO_CATEGORIES } from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';

const COMMITMENTS = [
  {
    number: '01',
    title: 'Thoughtful Print Quality',
    description:
      'Whether our default 2×8 twin sheet (cut into two 1×4 strips), a 4×6 landscape card, borderless strips, or a custom format request, every layout is crafted with balanced margins and clean typography.',
  },
  {
    number: '02',
    title: '5-Hour Sessions & Unli Prints',
    description:
      'Our ₱4,000 package includes 5 hours of unlimited physical prints (+₱500 per extended hour), studio lighting, draped backdrops, and full technical on-site support (3–5 personnel depending on availability).',
  },
  {
    number: '03',
    title: 'Custom Designs & QR Keepsakes',
    description:
      'Send your required design elements and our team shares your draft ahead of event day with complimentary layout revisions. Every package includes QR access for soft copies and timelapses.',
  },
] as const;

export function AboutPage() {
  const contact = getContactInfo();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'About — Empress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <>
      {/* Editorial dark header */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
            Our Story
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Minimalist by design, memorable by print.
          </h1>
        </Container>
      </section>

      {/* Editorial Narrative */}
      <section className="section-py-lg border-b border-border-light bg-ivory text-ink">
        <Container size="narrow">
          <Reveal>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              Empress and Co. &middot; Cebu
            </p>
            <div className="mt-7 flex flex-col gap-6 font-sans text-lead leading-[1.75] text-ink-secondary">
              <p>
                Empress and Co. is the parent company based in Cebu,
                Philippines, beginning our journey with Empress Photobooth—with
                plans to expand into additional offerings as we grow.
              </p>
              <p>
                Through Empress Photobooth, we pair Canon DSLR optics, studio
                LED lighting, and draped fabric backdrops with 5-hour sessions,
                unlimited physical prints, and full equipment &amp; technical
                on-site support (3&ndash;5 personnel depending on availability).
                Our standard package is ₱4,000 (+₱500 per extended hour), with
                ₱500 off for student events and a ₱3,500 option when our crew
                is included in event meals. Default prints are 2×8 twin sheets
                (cut into two 1×4 strips), alongside 4×6 landscape cards,
                borderless strips, and custom-requested formats.
              </p>
              <p>
                Every booking begins with a direct conversation—through our
                inquiry form or via social media—so our team can collect your
                required design elements, send your strip draft ahead of your
                event, and complete complimentary layout revisions.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Three Core Commitments */}
      <section
        data-surface="dark"
        className="section-py-md border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="default">
          <Reveal>
            <SectionHeading
              eyebrow="Our Commitments"
              title="How we show up."
              theme="dark"
            />
          </Reveal>

          <div className="mt-12 grid border-t border-border-dark md:grid-cols-3">
            {COMMITMENTS.map((item, index) => (
              <Reveal
                key={item.number}
                delay={index * 0.05}
                className={`py-9 md:py-10 ${
                  index > 0
                    ? 'border-t border-border-dark md:border-l md:border-t-0 md:pl-8 lg:pl-10'
                    : ''
                } ${index < COMMITMENTS.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
              >
                <span className="editorial-nums font-sans text-xs font-medium tracking-[0.18em] text-gold-muted">
                  {item.number}
                </span>
                <h3 className="mt-5 font-serif text-h3 font-normal text-ink-on-dark">
                  {item.title}
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink-on-dark-muted">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Event Versatility ruled list */}
      <section className="section-py-md border-b border-border-light bg-ivory text-ink">
        <Container size="default">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <SectionHeading
                eyebrow="Gatherings We Serve"
                title="Adaptable across occasions."
                description="From intimate family milestones to campus-wide programs across Cebu."
                theme="light"
              />
            </Reveal>

            <Reveal delay={0.05} className="lg:col-span-7">
              <ul className="border-t border-border-light-strong">
                {PORTFOLIO_CATEGORIES.map((category, index) => (
                  <li
                    key={category}
                    className="flex items-center justify-between border-b border-border-light py-5"
                  >
                    <span className="font-serif text-2xl font-normal text-ink">
                      {category}
                    </span>
                    <span className="editorial-nums font-sans text-xs tracking-[0.16em] text-gold-ink">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Verified Direct Studio Channels */}
      <section className="section-py-md border-b border-border-light bg-ivory-alt text-ink">
        <Container size="default">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <SectionHeading
                  eyebrow="Direct Studio Channels"
                  title="Reach our Cebu team directly."
                  description="All inquiries, quotations, and event-day confirmations are handled personally through our official channels."
                  theme="light"
                />
              </div>

              <div className="lg:col-span-7">
                <ul className="border-t border-border-light-strong">
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      Service Area
                    </span>
                    <span className="font-sans text-sm text-ink">
                      {OFFICIAL_CONTACT.location}
                    </span>
                  </li>
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      Phone
                    </span>
                    <a
                      href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                      className="editorial-nums inline-flex min-h-11 items-center font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                    >
                      {contact.phone}
                    </a>
                  </li>
                  {contact.email ? (
                    <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                        <Mail className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        Email
                      </span>
                      <a
                        href={`mailto:${contact.email}`}
                        className="inline-flex min-h-11 items-center break-all font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                      >
                        {contact.email}
                      </a>
                    </li>
                  ) : null}
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      Messenger
                    </span>
                    <a
                      href={contact.messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                    >
                      Message us on Messenger
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </li>
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      Facebook
                    </span>
                    <a
                      href={contact.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                    >
                      {OFFICIAL_CONTACT.facebookHandle}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </li>
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      Instagram
                    </span>
                    <a
                      href={contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                    >
                      {OFFICIAL_CONTACT.instagramHandle}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </li>
                  <li className="flex flex-col gap-1 border-b border-border-light py-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      TikTok
                    </span>
                    <a
                      href={contact.tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-sans text-sm text-navy no-underline underline-offset-4 hover:text-gold-ink hover:underline sm:min-h-0"
                    >
                      {OFFICIAL_CONTACT.tiktokHandle}
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Closing CTA band (Soft White contrasting cleanly against dark Footer) */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="narrow" className="text-center">
          <Reveal>
            <SectionHeading
              eyebrow="Start a Conversation"
              title="Let's plan your event setup."
              theme="light"
              align="center"
            />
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
