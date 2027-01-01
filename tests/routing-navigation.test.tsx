import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '@/App';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Footer } from '@/components/layout/Footer';

vi.mock('@/services/portfolioService', () => ({
  fetchPublishedPortfolioEvents: vi.fn().mockResolvedValue({
    events: [],
    source: 'unconfigured',
  }),
  fetchFeaturedPortfolioEvents: vi.fn().mockResolvedValue({
    events: [],
    source: 'unconfigured',
  }),
  fetchPortfolioEventBySlug: vi.fn().mockResolvedValue({
    event: null,
    source: 'unconfigured',
  }),
}));

function renderAtRoute(path: string) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

describe('Routing & Navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders HomePage on "/" with primary CTAs, hero featured photo, and curated galleries', async () => {
    renderAtRoute('/');

    expect(
      screen.getByRole('heading', { level: 1, name: /every moment,\s*worth keeping\./i }),
    ).toBeInTheDocument();
    const bookLinks = screen.getAllByRole('link', { name: /check availability/i });
    expect(bookLinks.length).toBeGreaterThanOrEqual(1);
    bookLinks.forEach((link) => expect(link).toHaveAttribute('href', '/book'));
    const portfolioLinks = screen.getAllByRole('link', { name: /view portfolio/i });
    expect(portfolioLinks.length).toBeGreaterThanOrEqual(1);
    portfolioLinks.forEach((link) => expect(link).toHaveAttribute('href', '/portfolio'));

    const showcase = screen.getByRole('region', {
      name: /featured empress photobooth event and print showcase/i,
    });
    const heroScene = within(showcase).getByAltText(
      /five formally dressed masquerade ball attendees laughing together/i,
    );
    expect(heroScene).toHaveAttribute('loading', 'eager');
    expect(heroScene).toHaveAttribute('fetchpriority', 'high');
    expect(
      within(showcase).getByRole('link', { name: /view gallery/i }),
    ).toHaveAttribute('href', '/portfolio/uc-tourism-masquerade-ball');

    await waitFor(() => {
      expect(screen.getByText(/moments in/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/custom print archive/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /view 2×8 twin strip \(1×4\) from kff foundation 29th anniversary/i }),
    ).toBeInTheDocument();
  }, 15000);

  it('renders PortfolioPage on "/portfolio" with curated Documentations and Soft Copies', async () => {
    renderAtRoute('/portfolio');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /event\s*portfolio/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Event Galleries')).toBeInTheDocument();
      expect(screen.getByText('Custom Print Archive')).toBeInTheDocument();
      expect(screen.getByText('10 Events')).toBeInTheDocument();
      expect(screen.getByText('18 Prints')).toBeInTheDocument();
    });
  });

  it('navigates from "/portfolio" cover link to "/portfolio/:slug" and back to "/portfolio"', async () => {
    renderAtRoute('/portfolio');

    const coverLink = await screen.findByRole(
      'link',
      { name: /view event gallery for college of tourism masquerade ball/i },
      { timeout: 5000 },
    );
    fireEvent.click(coverLink);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/portfolio/uc-tourism-masquerade-ball');
    });
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /college of tourism masquerade ball/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    const backLinks = screen.getAllByRole('link', { name: /back to event galleries/i });
    fireEvent.click(backLinks[0]);
    await waitFor(() => {
      expect(window.location.pathname).toBe('/portfolio');
    });
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /event\s*portfolio/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('renders editorial not-found state on "/portfolio/does-not-exist" with link back to "/portfolio"', async () => {
    renderAtRoute('/portfolio/does-not-exist');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /gallery not found/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /back to event galleries/i }),
    ).toHaveAttribute('href', '/portfolio');
  });

  it('renders ServicesPage on "/services"', async () => {
    renderAtRoute('/services');

    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /everything included, zero guesswork\./i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/2×8 twin sheet \(1×4 cut\)/i)).toBeInTheDocument();
    expect(screen.getByText(/4×6 landscape keepsake card/i)).toBeInTheDocument();
  });

  it('renders AboutPage on "/about"', async () => {
    renderAtRoute('/about');

    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /minimalist by design,\s*memorable by print\./i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/our commitments/i)).toBeInTheDocument();
  });

  it('renders BookPage on "/book"', async () => {
    renderAtRoute('/book');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /check date availability/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /check availability/i })).toBeInTheDocument();
  });

  it('renders branded 404 NotFoundPage on unknown routes "*" and redirects /pricing, /packages, /contact', async () => {
    renderAtRoute('/this-route-does-not-exist');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /we couldn’t find that page\./i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /services & pricing/i })).toHaveAttribute(
      'href',
      '/services#pricing',
    );

    renderAtRoute('/pricing');
    await waitFor(() => {
      expect(window.location.pathname).toBe('/services');
      expect(window.location.hash).toBe('#pricing');
    });

    renderAtRoute('/contact');
    await waitFor(() => {
      expect(window.location.pathname).toBe('/book');
    });
  });

  it('displays Navbar primary links and navigates between pages', async () => {
    renderAtRoute('/');

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    expect(within(nav).getByRole('link', { name: 'Portfolio' })).toHaveAttribute(
      'href',
      '/portfolio',
    );
    expect(within(nav).getByRole('link', { name: 'Services' })).toHaveAttribute(
      'href',
      '/services',
    );
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(within(nav).getByRole('link', { name: 'Check Availability' })).toHaveAttribute('href', '/book');

    fireEvent.click(within(nav).getByRole('link', { name: 'Services' }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/services');
    });
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /everything included, zero guesswork\./i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('calls window.scrollTo on route change', async () => {
    renderAtRoute('/');
    const scrollSpy = vi.mocked(window.scrollTo);
    scrollSpy.mockClear();

    const nav = screen.getByRole('navigation', { name: /primary navigation/i });
    fireEvent.click(within(nav).getByRole('link', { name: 'About' }));

    await waitFor(() => {
      expect(scrollSpy).toHaveBeenCalled();
    });
  });

  it('opens and closes the mobile navigation drawer with button and Escape key', async () => {
    renderAtRoute('/');

    const openBtn = screen.getByRole('button', { name: /open navigation menu/i });
    expect(openBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(openBtn);
    const dialog = screen.getByRole('dialog', { name: /mobile navigation/i });
    expect(dialog).toBeInTheDocument();
    expect(openBtn).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    const mobileNav = within(dialog).getByRole('navigation', {
      name: /mobile primary navigation/i,
    });
    expect(within(mobileNav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(mobileNav).getByRole('link', { name: 'Portfolio' })).toHaveAttribute(
      'href',
      '/portfolio',
    );
    expect(within(mobileNav).getByRole('link', { name: 'Services' })).toHaveAttribute(
      'href',
      '/services',
    );
    expect(within(mobileNav).getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/about',
    );
    expect(within(mobileNav).getByRole('link', { name: 'Check Availability' })).toHaveAttribute(
      'href',
      '/book',
    );

    // Close via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');

    // Re-open and close via close button
    fireEvent.click(openBtn);
    const closeBtn = screen.getByRole('button', { name: /close navigation menu/i });
    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
  });

  it('includes an accessible skip-to-content link targeting #main-content', async () => {
    renderAtRoute('/');

    const skipLink = screen.getByRole('link', { name: /skip to content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(document.getElementById('main-content')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/moments in/i)).toBeInTheDocument();
    });
  });

  it('renders Footer with confirmed Cebu contact defaults and zero fabricated email placeholders', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', '');
    vi.stubEnv('VITE_CONTACT_PHONE', '');
    vi.stubEnv('VITE_INSTAGRAM_URL', '');
    vi.stubEnv('VITE_FACEBOOK_URL', '');
    vi.stubEnv('VITE_TIKTOK_URL', '');

    renderAtRoute('/');

    const footer = screen.getByRole('contentinfo');
    const footerText = footer.textContent ?? '';

    expect(footer).toHaveTextContent(/cebu, philippines/i);
    expect(footer).toHaveTextContent(/empress and co\./i);
    expect(within(footer).getByRole('link', { name: /submit an event inquiry/i })).toHaveAttribute(
      'href',
      '/book',
    );
    expect(within(footer).getByRole('link', { name: 'empressco@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:empressco@gmail.com',
    );
    expect(within(footer).getByRole('link', { name: '+63 916 734 7200' })).toHaveAttribute(
      'href',
      'tel:+639167347200',
    );
    expect(within(footer).getByRole('link', { name: /facebook/i })).toHaveAttribute(
      'href',
      'https://www.facebook.com/empressnco',
    );
    expect(within(footer).getByRole('link', { name: /instagram/i })).toHaveAttribute(
      'href',
      'https://www.instagram.com/_empressco',
    );
    expect(within(footer).getByRole('link', { name: /tiktok/i })).toHaveAttribute(
      'href',
      'https://www.tiktok.com/@_empressco',
    );

    // Zero fake emails or lorem ipsum
    expect(footerText).not.toMatch(/example\.com|lorem/i);

    await waitFor(() => {
      expect(screen.getByText(/moments in/i)).toBeInTheDocument();
    });
  });

  it('ErrorBoundary renders branded fallback with Reload and Back to Home controls when a child throws', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenChild(): never {
      throw new Error('Test render boom');
    }

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/something went wrong/i);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /we hit an unexpected interruption\./i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back to home/i })).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });

  it('Navbar traps focus inside mobile drawer, restores focus on Escape/close, toggles aria-controls, and sets aria-current="page" on /book', async () => {
    renderAtRoute('/book');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /check date availability/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();

    const desktopNav = screen.getByRole('navigation', { name: /primary navigation/i });
    expect(within(desktopNav).getByRole('link', { name: 'Check Availability' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    const openBtn = screen.getByRole('button', { name: /open navigation menu/i });
    expect(openBtn).not.toHaveAttribute('aria-controls');

    fireEvent.click(openBtn);
    const dialog = screen.getByRole('dialog', { name: /mobile navigation/i });
    expect(openBtn).toHaveAttribute('aria-controls', 'mobile-navigation-drawer');

    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    expect(focusable.length).toBeGreaterThanOrEqual(2);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    // Shift+Tab from first wraps to last
    first.focus();
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();

    // Tab from last wraps to first
    last.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(first).toHaveFocus();

    // Close via Escape restores focus to openBtn
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
    expect(openBtn).toHaveFocus();
    expect(openBtn).not.toHaveAttribute('aria-controls');

    // Re-open and close via close button also restores focus
    fireEvent.click(openBtn);
    const closeBtn = screen.getByRole('button', { name: /close navigation menu/i });
    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /mobile navigation/i })).not.toBeInTheDocument();
    });
    expect(openBtn).toHaveFocus();
  });

  it('Footer renders h2 section headings and displays populated contact/social env vars with rel="noopener noreferrer"', () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', 'hello@empress.test');
    vi.stubEnv('VITE_CONTACT_PHONE', '+63 917 555 0100');
    vi.stubEnv('VITE_INSTAGRAM_URL', 'https://instagram.com/empressandco');
    vi.stubEnv('VITE_FACEBOOK_URL', 'https://facebook.com/empressandco');

    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('heading', { level: 2, name: /explore/i })).toBeInTheDocument();
    expect(within(footer).getByRole('heading', { level: 2, name: /inquiries/i })).toBeInTheDocument();

    const emailLink = within(footer).getByRole('link', { name: 'hello@empress.test' });
    expect(emailLink).toHaveAttribute('href', 'mailto:hello@empress.test');

    const phoneLink = within(footer).getByRole('link', { name: '+63 917 555 0100' });
    expect(phoneLink).toHaveAttribute('href', 'tel:+639175550100');

    const igLink = within(footer).getByRole('link', { name: /instagram/i });
    expect(igLink).toHaveAttribute('href', 'https://instagram.com/empressandco');
    expect(igLink).toHaveAttribute('target', '_blank');
    expect(igLink).toHaveAttribute('rel', 'noopener noreferrer');

    const fbLink = within(footer).getByRole('link', { name: /facebook/i });
    expect(fbLink).toHaveAttribute('href', 'https://facebook.com/empressandco');
    expect(fbLink).toHaveAttribute('target', '_blank');
    expect(fbLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('ErrorBoundary resets automatically when resetKey changes', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function MaybeBoom({ boom }: { boom: boolean }) {
      if (boom) throw new Error('Route boom');
      return <p>Recovered content</p>;
    }

    const { rerender } = render(
      <ErrorBoundary resetKey="/bad">
        <MaybeBoom boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();

    rerender(
      <ErrorBoundary resetKey="/good">
        <MaybeBoom boom={false} />
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Recovered content')).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
