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
      'Every strip format—whether 1×4 or 2×6—is laid out with balanced margins, legible typography, and restrained design so guests genuinely keep what they take home.',
  },
  {
    number: '02',
    title: 'Calm On-Site Execution',
    description:
      'Events already carry enough moving parts. We focus on organized setup, smooth pacing at the booth, and an understated presence that complements your venue.',
  },
  {
    number: '03',
    title: 'Seamless Digital Keepsakes',
    description:
      'Physical prints remain our centerpiece, paired with straightforward QR access so guests can download their soft copies and timelapse effortlessly.',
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
                EMPress and Co. is a creative photobooth studio based in Cebu,
                Philippines. We built our approach around a simple belief: a
                photobooth should feel like a thoughtful part of your event, not
                visual clutter competing with it.
              </p>
              <p>
                Instead of crowded templates or hurried printouts, we keep the
                experience clean and composed—offering custom event and
                organization frames, classic 1×4 and 2×6 strip formats, and
                immediate QR access for digital soft copies and timelapses.
              </p>
              <p>
                Every booking begins with a direct conversation about your date,
                venue, and guests, allowing us to prepare frame details and
                print recommendations that fit the character of your gathering.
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
