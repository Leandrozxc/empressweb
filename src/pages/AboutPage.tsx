import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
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
    title: 'Unlimited Start-to-End Coverage',
    description:
      'Service runs from the start to the end of your event with unlimited photos taken throughout—paired with organized setup and a limited selection of props available upon request.',
  },
  {
    number: '03',
    title: 'Custom Designs & QR Keepsakes',
    description:
      'Send your required design elements and our team sends the draft when ready for adjustments while time permits. Every package includes QR access for soft copies and timelapses.',
  },
] as const;

export function AboutPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'About — EMPress and Co.';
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
            Minimalist by design, <em className="italic">memorable by print.</em>
          </h1>
        </Container>
      </section>

      {/* Editorial Narrative */}
      <section className="section-py-lg border-b border-border-light bg-ivory text-ink">
        <Container size="narrow">
          <Reveal>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              EMPress and Co. &middot; Cebu
            </p>
            <div className="mt-7 flex flex-col gap-6 font-sans text-lead leading-[1.75] text-ink-secondary">
              <p>
                EMPress and Co. is the parent company based in Cebu,
                Philippines, beginning our journey with EMPress Photobooth—with
                plans to expand into additional offerings as we grow.
              </p>
              <p>
                Through EMPress Photobooth, we deliver unlimited start-to-end
                event coverage with default 2×8 twin sheets (cut into two 1×4
                strips), 4×6 landscape cards, borderless strips, and
                custom-requested formats. Every package includes instant QR
                access to digital soft copies and session timelapses, and a
                limited selection of props can be requested upon appointment.
              </p>
              <p>
                Every booking begins with a direct conversation—either through
                our inquiry form or via social media—so our team can collect
                your required design elements, send your strip draft when ready,
                and accommodate adjustments while there is still time before
                your event.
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
              title={
                <>
                  How we <em className="italic">show up.</em>
                </>
              }
              theme="dark"
            />
          </Reveal>

          <div className="mt-12 grid border-t border-border-dark md:grid-cols-3">
            {COMMITMENTS.map((item, index) => (
              <Reveal
                key={item.number}
                delay={index * 0.06}
                className={`py-9 md:py-10 ${
                  index > 0
                    ? 'border-t border-border-dark md:border-l md:border-t-0 md:pl-8 lg:pl-10'
                    : ''
                } ${index < COMMITMENTS.length - 1 ? 'md:pr-8 lg:pr-10' : ''}`}
              >
                <span className="editorial-nums font-sans text-xs font-medium tracking-[0.2em] text-gold-muted">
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
                title={
                  <>
                    Adaptable across <em className="italic">occasions.</em>
                  </>
                }
                description="From intimate family milestones to campus-wide programs across Cebu."
                theme="light"
              />
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-7">
              <ul className="border-t border-border-light-strong">
                {PORTFOLIO_CATEGORIES.map((category, index) => (
                  <li
                    key={category}
                    className="flex items-center justify-between border-b border-border-light py-5"
                  >
                    <span className="font-serif text-2xl font-normal text-ink">
                      {category}
                    </span>
                    <span className="editorial-nums font-sans text-xs tracking-[0.18em] text-gold-ink">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Closing CTA */}
      <section
        data-surface="dark"
        className="section-py-md bg-navy-royal text-ink-on-dark"
      >
        <Container size="narrow" className="text-center">
          <Reveal>
            <SectionHeading
              eyebrow="Start a Conversation"
              title={
                <>
                  Let&rsquo;s plan your <em className="italic">event setup.</em>
                </>
              }
              theme="dark"
              align="center"
            />
            <div className="mt-8">
              <Button to="/book" variant="primary" size="lg">
                Send an Inquiry
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
