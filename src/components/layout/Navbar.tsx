import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { getContactInfo } from '@/config/contact';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { DURATION, EASE_DRAWER } from '@/lib/motion';
import { cn } from '@/components/ui/cn';

const NAV_LINKS = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const dismissReasonRef = useRef<'dismiss' | 'navigate' | null>(null);

  // Track subtle scrolled state for crisp bottom hairline
  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer on route navigation without stealing focus back to toggle button
  useEffect(() => {
    setMobileOpen((prev) => {
      if (prev) {
        dismissReasonRef.current = 'navigate';
      }
      return false;
    });
  }, [pathname]);

  // Escape key, body scroll lock, inert background, and focus management for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const backgroundEls = [
      document.querySelector('header'),
      document.querySelector('main'),
      document.querySelector('footer'),
    ].filter((el): el is HTMLElement => el !== null);
    const previousInertState = backgroundEls.map((el) => ({
      el,
      hadInert: el.hasAttribute('inert'),
    }));
    backgroundEls.forEach((el) => el.setAttribute('inert', ''));

    const frameId = window.requestAnimationFrame(() => {
      drawerCloseRef.current?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissReasonRef.current = 'dismiss';
        setMobileOpen(false);
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    const triggerEl = toggleButtonRef.current;
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      previousInertState.forEach(({ el, hadInert }) => {
        if (!hadInert) {
          el.removeAttribute('inert');
        }
      });
      window.removeEventListener('keydown', onKeyDown);
      const reason = dismissReasonRef.current;
      dismissReasonRef.current = null;
      if (reason === 'dismiss') {
        triggerEl?.focus();
      }
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        data-surface="dark"
        className={cn(
          'sticky top-0 z-40 min-h-[var(--navbar-height)] w-full border-b bg-navy pt-[env(safe-area-inset-top,0px)] text-ink-on-dark transition-[border-color] duration-200',
          isScrolled ? 'border-border-dark-gold' : 'border-border-dark',
        )}
      >
        <Container size="wide" className="flex h-[var(--navbar-height)] items-center justify-between gap-3 sm:gap-6">
          <Link
            to="/"
            className="inline-flex shrink-0 items-center py-1 no-underline"
            aria-label="Empress and Co. — Home"
            aria-current={pathname === '/' ? 'page' : undefined}
          >
            <BrandLogo variant="light" />
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'relative py-2 font-sans text-xs font-medium uppercase tracking-[0.16em] no-underline transition-colors duration-200',
                    isActive
                      ? 'text-gold'
                      : 'text-ink-on-dark hover:text-gold',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-px bg-gold"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}

            <Button
              to="/book"
              variant="primary"
              size="sm"
              aria-current={pathname === '/book' ? 'page' : undefined}
              className="ml-2"
            >
              Check Availability
            </Button>
          </nav>

          {/* Mobile sticky booking CTA + menu toggle */}
          <div className="flex items-center gap-2.5 md:hidden">
            {pathname !== '/book' ? (
              <Button
                to="/book"
                variant="primary"
                size="sm"
                className="px-3.5"
              >
                Check Availability
              </Button>
            ) : null}
            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? 'mobile-navigation-drawer' : undefined}
              className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile slide-over navigation drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden" data-surface="dark">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.12 : DURATION.panelExit, ease: EASE_DRAWER } }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: EASE_DRAWER }}
              className="fixed inset-0 bg-navy/85"
              onClick={() => {
                dismissReasonRef.current = 'dismiss';
                setMobileOpen(false);
              }}
            />

            <motion.div
              ref={drawerRef}
              id="mobile-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { transform: 'translateX(100%)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { transform: 'translateX(0%)' }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      transform: 'translateX(100%)',
                      transition: { duration: DURATION.panelExit, ease: EASE_DRAWER },
                    }
              }
              transition={{ duration: prefersReducedMotion ? 0.14 : DURATION.panelEnter, ease: EASE_DRAWER }}
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-y-auto overscroll-contain border-l border-border-dark-gold bg-navy text-ink-on-dark"
            >
              <div className="flex h-[var(--navbar-height)] items-center justify-between border-b border-border-dark px-5">
                <BrandLogo variant="light" />
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => {
                    dismissReasonRef.current = 'dismiss';
                    setMobileOpen(false);
                  }}
                  aria-label="Close navigation menu"
                  className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-dark text-ink-on-dark hover:border-gold hover:text-gold"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <nav
                aria-label="Mobile primary navigation"
                className="flex flex-1 flex-col px-5 py-6"
              >
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    cn(
                      'border-b border-border-dark py-4 font-serif text-2xl font-normal no-underline transition-colors duration-200',
                      isActive ? 'text-gold' : 'text-ink-on-dark hover:text-gold',
                    )
                  }
                >
                  Home
                </NavLink>
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'border-b border-border-dark py-4 font-serif text-2xl font-normal no-underline transition-colors duration-200',
                        isActive ? 'text-gold' : 'text-ink-on-dark hover:text-gold',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}

                <div className="mt-8">
                  <Button
                    to="/book"
                    variant="primary"
                    size="lg"
                    aria-current={pathname === '/book' ? 'page' : undefined}
                    className="w-full"
                  >
                    Check Availability
                  </Button>
                </div>
              </nav>

              <div className="border-t border-border-dark px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]">
                <p className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold">
                  Cebu, Philippines
                </p>
                <p className="mt-1.5 font-sans text-xs text-ink-on-dark-subtle">
                  Empress Photobooth &middot; Inquiry-based bookings.
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-sans text-xs">
                  <a
                    href={getContactInfo().messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center text-ink-on-dark-muted no-underline underline-offset-4 hover:text-gold hover:underline"
                  >
                    Messenger
                  </a>
                  <a
                    href={getContactInfo().smsHref}
                    className="inline-flex min-h-9 items-center text-ink-on-dark-muted no-underline underline-offset-4 hover:text-gold hover:underline"
                  >
                    SMS / Call
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
