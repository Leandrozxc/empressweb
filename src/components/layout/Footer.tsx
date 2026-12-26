import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Container } from '@/components/ui/Container';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/book', label: 'Book Us' },
] as const;

export function Footer() {
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || '';
  const contactPhone = import.meta.env.VITE_CONTACT_PHONE?.trim() || '';
  const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL?.trim() || '';
  const facebookUrl = import.meta.env.VITE_FACEBOOK_URL?.trim() || '';
  const hasSocialLinks = Boolean(instagramUrl || facebookUrl);
  const year = new Date().getFullYear();

  return (
    <footer
      data-surface="dark"
      className="border-t border-border-dark-gold bg-navy text-ink-on-dark"
    >
      <Container size="wide" className="py-16 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Brand column */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex no-underline"
              aria-label="EMPress and Co. — Home"
            >
              <BrandLogo variant="light" showSubtext />
            </Link>
            <p className="mt-5 max-w-sm font-sans text-sm leading-relaxed text-ink-on-dark-muted">
              Minimalist photobooth experiences crafted for celebrations,
              campus gatherings, and corporate events in Cebu.
            </p>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3">
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-muted">
              Explore
            </p>
            <ul className="mt-5 flex flex-col gap-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="font-sans text-sm text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct inquiry & location column */}
          <div className="md:col-span-4">
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-muted">
              Inquiries
            </p>
            <ul className="mt-5 flex flex-col gap-3 font-sans text-sm text-ink-on-dark-muted">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Cebu, Philippines</span>
              </li>

              {contactEmail ? (
                <li className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${contactEmail}`}
                    className="break-all text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold"
                  >
                    {contactEmail}
                  </a>
                </li>
              ) : null}

              {contactPhone ? (
                <li className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                    className="editorial-nums text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold"
                  >
                    {contactPhone}
                  </a>
                </li>
              ) : null}

              {!contactEmail && !contactPhone ? (
                <li>
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-1.5 text-gold no-underline underline-offset-4 hover:underline"
                  >
                    Submit an event inquiry
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </li>
              ) : null}
            </ul>

            {hasSocialLinks ? (
              <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-border-dark pt-5">
                {instagramUrl ? (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold"
                  >
                    Instagram
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}
                {facebookUrl ? (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold"
                  >
                    Facebook
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom legal bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-border-dark pt-6 sm:flex-row sm:items-center">
          <p className="editorial-nums font-sans text-xs text-ink-on-dark-subtle">
            &copy; {year} EMPress and Co. All rights reserved.
          </p>
          <p className="font-sans text-xs text-ink-on-dark-subtle">
            Rates and availability confirmed upon inquiry.
          </p>
        </div>
      </Container>
    </footer>
  );
}
