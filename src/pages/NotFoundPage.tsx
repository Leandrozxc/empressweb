import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

export function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Page Not Found — Empress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <section className="section-py-lg bg-ivory text-ink">
      <Container size="narrow" className="text-center">
        <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
          404 &middot; Page Not Found
        </p>
        <h1 className="mt-4 font-serif text-h1 font-normal text-ink">
          We couldn&rsquo;t find that page.
        </h1>
        <p className="mx-auto mt-4 max-w-[48ch] font-sans text-lead text-ink-secondary">
          The link you followed may have moved or been mistyped. Explore our
          galleries, check package rates, or inquire about your event date below.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Button to="/book" variant="primary" size="md">
            Check Availability
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Button>
          <Button to="/services#pricing" variant="outline-dark" size="md">
            Services &amp; Pricing
          </Button>
          <Button to="/portfolio" variant="ghost" size="md">
            View Portfolio
          </Button>
          <Button to="/" variant="ghost" size="md">
            Back to Home
          </Button>
        </div>
      </Container>
    </section>
  );
}
