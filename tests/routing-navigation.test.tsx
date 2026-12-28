import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '@/App';

vi.mock('@/services/portfolioService', () => ({
  fetchPublishedPortfolioEvents: vi.fn().mockResolvedValue({
    events: [],
    source: 'unconfigured',
  }),
  fetchFeaturedPortfolioEvents: vi.fn().mockResolvedValue({
    events: [],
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
    expect(screen.getByRole('link', { name: /inquire now/i })).toHaveAttribute('href', '/book');
    expect(screen.getByRole('link', { name: /view portfolio/i })).toHaveAttribute(
      'href',
      '/portfolio',
    );

    const heroImg = screen.getByAltText(/dual 2×6 photobooth strip from college of tourism masquerade ball/i);
    expect(heroImg).toHaveAttribute('loading', 'eager');
    expect(heroImg).toHaveAttribute('fetchpriority', 'high');

    await waitFor(() => {
      expect(screen.getByText(/moments in/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/curated soft copies/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /view dual 2×6 strip from kff foundation 29th anniversary/i }),
    ).toBeInTheDocument();
  }, 15000);

  it('renders PortfolioPage on "/portfolio" with curated Documentations and Soft Copies', async () => {
    renderAtRoute('/portfolio');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /event\s*portfolio\./i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Event Documentations')).toBeInTheDocument();
      expect(screen.getByText('Curated Soft Copies')).toBeInTheDocument();
      expect(screen.getByText('07 Events')).toBeInTheDocument();
      expect(screen.getByText('18 Prints')).toBeInTheDocument();
    });
  });

  it('navigates from "/portfolio" cover link to "/portfolio/:slug" and back to "/portfolio"', async () => {
    renderAtRoute('/portfolio');

    const coverLink = await screen.findByRole(
      'link',
      { name: /view event documentation for college of tourism masquerade ball/i },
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

    const backLinks = screen.getAllByRole('link', { name: /back to event documentations/i });
    fireEvent.click(backLinks[0]);
    await waitFor(() => {
      expect(window.location.pathname).toBe('/portfolio');
    });
    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /event\s*portfolio\./i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it('renders editorial not-found state on "/portfolio/does-not-exist" with link back to "/portfolio"', async () => {
    renderAtRoute('/portfolio/does-not-exist');

    expect(
      await screen.findByRole(
        'heading',
        { level: 1, name: /documentation\s*not found\./i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /back to event documentations/i }),
    ).toHaveAttribute('href', '/portfolio');
  });

  it('renders ServicesPage on "/services"', async () => {
    renderAtRoute('/services');

    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /thoughtfully crafted\s*keepsakes\./i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('1×4 Print Strip')).toBeInTheDocument();
    expect(screen.getByText('2×6 Print Strip')).toBeInTheDocument();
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
        { level: 1, name: /reserve your\s*date\./i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit inquiry/i })).toBeInTheDocument();
  });

  it('redirects unknown routes "*" back to HomePage "/"', async () => {
    renderAtRoute('/this-route-does-not-exist');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });
    expect(
      screen.getByRole('heading', { level: 1, name: /every moment,\s*worth keeping\./i }),
    ).toBeInTheDocument();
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
    expect(within(nav).getByRole('link', { name: 'Book Us' })).toHaveAttribute('href', '/book');

    fireEvent.click(within(nav).getByRole('link', { name: 'Services' }));
    await waitFor(() => {
      expect(window.location.pathname).toBe('/services');
    });
    expect(
      await screen.findByRole(
        'heading',
        {
          level: 1,
          name: /thoughtfully crafted\s*keepsakes\./i,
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
    expect(within(mobileNav).getByRole('link', { name: 'Book Us' })).toHaveAttribute(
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

  it('renders Footer with honest Cebu location and zero fabricated email/phone/social placeholders', async () => {
    vi.stubEnv('VITE_CONTACT_EMAIL', '');
    vi.stubEnv('VITE_CONTACT_PHONE', '');
    vi.stubEnv('VITE_INSTAGRAM_URL', '');
    vi.stubEnv('VITE_FACEBOOK_URL', '');

    renderAtRoute('/');

    const footer = screen.getByRole('contentinfo');
    const footerText = footer.textContent ?? '';

    expect(footer).toHaveTextContent(/cebu, philippines/i);
    expect(footer).toHaveTextContent(/empress and co\./i);
    expect(within(footer).getByRole('link', { name: /submit an event inquiry/i })).toHaveAttribute(
      'href',
      '/book',
    );

    // Zero fake emails, phones, or dead social links
    expect(footer.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(footer.querySelector('a[href^="tel:"]')).toBeNull();
    expect(within(footer).queryByRole('link', { name: /instagram/i })).not.toBeInTheDocument();
    expect(within(footer).queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument();
    expect(footerText).not.toMatch(/example\.com|@gmail\.com|\+63\s*9\d{2}|lorem/i);

    await waitFor(() => {
      expect(screen.getByText(/moments in/i)).toBeInTheDocument();
    });
  });
});
