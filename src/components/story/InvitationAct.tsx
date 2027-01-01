import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getContactInfo, OFFICIAL_CONTACT } from '@/config/contact';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DURATION, EASE_OUT } from '@/lib/motion';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

/**
 * Act 06 — The Invitation.
 * Warm Linen closing band contrasting cleanly against the dark Footer,
 * with a unified primary booking CTA and clickable Messenger/IG links.
 */
export function InvitationAct() {
  const prefersReducedMotion = useReducedMotion();
  const contact = getContactInfo();

  return (
    <section className="section-py-lg overflow-x-clip border-t border-border-light bg-ivory-alt text-ink">
      <Container size="narrow" className="text-center">
        <div className="flex flex-col items-center">
          <motion.div
            aria-hidden="true"
            className="h-px w-24 origin-center bg-gold-muted sm:w-32"
            initial={prefersReducedMotion ? false : { transform: 'scaleX(0)' }}
            whileInView={{ transform: 'scaleX(1)' }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: prefersReducedMotion ? 0 : DURATION.reveal, ease: EASE_OUT }}
            style={prefersReducedMotion ? { transform: 'scaleX(1)' } : undefined}
          />

          <Reveal delay={0.05} className="mt-8 flex flex-col items-center">
            <img
              src={empressSymbol}
              alt="Empress and Co. emblem"
              width={40}
              height={36}
              className="mb-6 h-9 w-auto object-contain"
              decoding="async"
            />

            <SectionHeading
              eyebrow="Check Availability"
              title="Planning a gathering in Cebu?"
              description="Check date availability online or message our studio directly on social media. We review every inquiry manually and reply personally within 24 hours—no online payment required."
              theme="light"
              align="center"
            />

            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Button to="/book" variant="primary" size="lg">
                Check Availability
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-sans text-xs">
              <a
                href={contact.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 font-medium text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-9"
              >
                Messenger ({OFFICIAL_CONTACT.facebookHandle})
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-9"
              >
                Facebook ({OFFICIAL_CONTACT.facebookHandle})
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-9"
              >
                Instagram ({OFFICIAL_CONTACT.instagramHandle})
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <a
                href={contact.smsHref}
                className="editorial-nums inline-flex min-h-11 items-center gap-1 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-9"
              >
                SMS {contact.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
