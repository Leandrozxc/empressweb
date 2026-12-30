import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { getContactInfo, OFFICIAL_CONTACT } from '@/config/contact';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Container } from '@/components/ui/Container';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/book', label: 'Check Availability' },
] as const;

export function Footer() {
  const {
    email: contactEmail,
    phone: contactPhone,
    instagramUrl,
    facebookUrl,
    tiktokUrl,
  } = getContactInfo();
  const hasSocialLinks = Boolean(instagramUrl || facebookUrl || tiktokUrl);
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
              aria-label="Empress and Co. — Home"
            >
              <BrandLogo variant="light" showSubtext />
            </Link>
            <p className="mt-5 max-w-sm font-sans text-sm leading-relaxed text-ink-on-dark-muted">
              Empress and Co. &mdash; home of Empress Photobooth in Cebu,
              Philippines. Studio-lit DSLR photobooth experiences, custom print
              strips, and instant QR keepsakes for celebrations, campus galas,
              and corporate gatherings.
            </p>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3">
            <h2 className="font-sans text-eyebrow font-medium uppercase text-gold-muted">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-0.5 sm:mt-5 sm:gap-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex min-h-11 items-center font-sans text-sm text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct inquiry & location column */}
          <div className="md:col-span-4">
            <h2 className="font-sans text-eyebrow font-medium uppercase text-gold-muted">
              Inquiries
            </h2>
            <ul className="mt-4 flex flex-col gap-1 font-sans text-sm text-ink-on-dark-muted sm:mt-5 sm:gap-2.5">
              <li className="flex min-h-11 items-center gap-2.5 sm:min-h-0 sm:items-start sm:py-1">
                <MapPin
                  className="h-4 w-4 shrink-0 text-gold-muted sm:mt-0.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{OFFICIAL_CONTACT.location}</span>
              </li>

              {contactEmail ? (
                <li className="flex items-center gap-2.5 sm:items-start">
                  <Mail
                    className="h-4 w-4 shrink-0 text-gold-muted sm:mt-1.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex min-h-11 items-center break-all text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    {contactEmail}
                  </a>
                </li>
              ) : null}

              {contactPhone ? (
                <li className="flex items-center gap-2.5 sm:items-start">
                  <Phone
                    className="h-4 w-4 shrink-0 text-gold-muted sm:mt-1.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                    className="editorial-nums inline-flex min-h-11 items-center text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    {contactPhone}
                  </a>
                </li>
              ) : null}

              <li>
                <Link
                  to="/book"
                  className="inline-flex min-h-11 items-center gap-1.5 text-gold no-underline underline-offset-4 hover:underline sm:min-h-0 sm:py-1"
                >
                  Submit an event inquiry
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </li>
            </ul>

            {hasSocialLinks ? (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-dark pt-5">
                {facebookUrl ? (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    Facebook
                    <span className="normal-case tracking-normal text-ink-on-dark-subtle">
                      ({OFFICIAL_CONTACT.facebookHandle})
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}
                {instagramUrl ? (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    Instagram
                    <span className="normal-case tracking-normal text-ink-on-dark-subtle">
                      ({OFFICIAL_CONTACT.instagramHandle})
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                ) : null}
                {tiktokUrl ? (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 font-sans text-xs uppercase tracking-[0.14em] text-ink-on-dark-muted no-underline transition-colors duration-200 hover:text-gold sm:min-h-0 sm:py-1"
                  >
                    TikTok
                    <span className="normal-case tracking-normal text-ink-on-dark-subtle">
                      ({OFFICIAL_CONTACT.tiktokHandle})
                    </span>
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
            &copy; {year} Empress and Co. All rights reserved.
          </p>
          <p className="font-sans text-xs text-ink-on-dark-subtle">
            Manual availability check &amp; custom quotation &middot; Inquiries do not automatically reserve a date.
          </p>
        </div>
      </Container>
    </footer>
  );
}
