import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import empressSymbol from '@/assets/empress_e_watermark_symbol.png';

/**
 * Act 06 — The Invitation.
 * Quiet, generous closing chapter with an expanding gold hairline rule,
 * official EMPress emblem mark, and direct inquiry CTA.
 */
export function InvitationAct() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 90%', 'center 60%'],
  });

  const ruleTransform = useTransform(
    scrollYProgress,
    [0, 1],
    ['scaleX(0)', 'scaleX(1)'],
  );

  return (
    <section
      ref={sectionRef}
      className="section-py-lg overflow-x-clip bg-ivory text-ink"
    >
      <Container size="narrow" className="text-center">
        <div className="flex flex-col items-center">
          <motion.div
            aria-hidden="true"
            className="h-px w-24 origin-center bg-gold-muted sm:w-32"
            style={prefersReducedMotion ? { transform: 'scaleX(1)' } : { transform: ruleTransform }}
          />

          <Reveal delay={0.05} className="mt-8 flex flex-col items-center">
            <img
              src={empressSymbol}
              alt="EMPress and Co. emblem"
              className="mb-6 h-9 w-auto object-contain"
              decoding="async"
            />

            <SectionHeading
              eyebrow="Reserve Your Date"
              title={
                <>
                  Planning a gathering <em className="italic">in Cebu?</em>
                </>
              }
              description="Submit an inquiry here or message us directly on Facebook (@empressnco), Instagram, or TikTok (@_empressco). Rates are confirmed personally upon review."
              theme="light"
              align="center"
            />

            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Button to="/book" variant="secondary" size="lg">
                Request a Quote / Book Us
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
