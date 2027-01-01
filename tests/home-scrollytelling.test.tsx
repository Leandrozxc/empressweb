import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { HomePage } from '@/pages/HomePage';
import {
  CURATED_DOCUMENTATION_EVENTS,
  FEATURED_SOFT_COPIES,
} from '@/data/curatedGallery';
import type { PortfolioEvent } from '@/types';

let mockReducedMotion = false;

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return {
    ...actual,
    useReducedMotion: () => mockReducedMotion,
  };
});

const mockUsePortfolio = vi.fn();

vi.mock('@/hooks/usePortfolio', () => ({
  usePortfolio: (...args: unknown[]) => mockUsePortfolio(...args),
}));

interface MatchMediaConfig {
  desktop?: boolean;
  twoColumn?: boolean;
  reducedMotion?: boolean;
}

function mockMatchMedia(config: MatchMediaConfig = {}) {
  const { desktop = false, twoColumn = false, reducedMotion = false } = config;

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => {
      let matches = false;
      if (query.includes('min-width: 1024px')) {
        matches = desktop;
      } else if (query.includes('min-width: 640px')) {
        matches = twoColumn;
      } else if (query.includes('prefers-reduced-motion')) {
        matches = reducedMotion;
      }

      return {
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
    }),
  });
}

function renderHomePage(options: { reducedMotion?: boolean } = {}) {
  const reducedMotion = options.reducedMotion ? 'always' : 'user';
  return render(
    <MotionConfig reducedMotion={reducedMotion}>
      <MemoryRouter initialEntries={['/']}>
        <main id="main-content">
          <HomePage />
        </main>
      </MemoryRouter>
    </MotionConfig>,
  );
}

const SAMPLE_DYNAMIC_EVENTS: PortfolioEvent[] = [
  {
    ...CURATED_DOCUMENTATION_EVENTS[0],
    id: 'dyn-1',
    slug: 'dynamic-gala-night',
    title: 'Dynamic Gala Night',
  },
  {
    ...CURATED_DOCUMENTATION_EVENTS[1],
    id: 'dyn-2',
    slug: 'dynamic-debut-evening',
    title: 'Dynamic Debut Evening',
  },
];

describe('HomePage 6-Act Editorial Showcase', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockReducedMotion = false;
    mockMatchMedia();
    mockUsePortfolio.mockReturnValue({
      events: [],
      filter: 'All',
      setFilter: vi.fn(),
      isLoading: false,
      error: null,
      source: 'unconfigured',
      reload: vi.fn(),
    });
  });

  it('renders all 6 acts cleanly with alternating surfaces and a single h1', () => {
    const { container } = renderHomePage();

    const sections = container.querySelectorAll('main > section');
    expect(sections).toHaveLength(6);

    // Exactly one h1 on the page
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    // Verify reordered surface cadence (dark -> light -> dark -> linen -> ivory -> linen)
    expect(sections[0]).toHaveAttribute('data-surface', 'dark');
    expect(sections[1]).not.toHaveAttribute('data-surface', 'dark');
    expect(sections[2]).toHaveAttribute('data-surface', 'dark');
    expect(sections[5]).not.toHaveAttribute('data-surface', 'dark');

    // Story progress bar is rendered when motion is allowed
    expect(
      container.querySelector('div.fixed.h-\\[2px\\].origin-left.bg-gold'),
    ).toBeInTheDocument();

    expect(document.title).toBe(
      'Empress and Co. — Minimalist Photobooth Studio in Cebu',
    );
  });

  it('Act 01 Opening has instant LCP copy, inclusion chips, proof bar, HeroShowcase controls, and Lightbox preview', async () => {
    const { container } = renderHomePage();
    const act1 = container.querySelectorAll('main > section')[0] as HTMLElement;

    expect(
      within(act1).getByRole('heading', {
        level: 1,
        name: /every moment,\s*worth keeping\./i,
      }),
    ).toBeInTheDocument();

    expect(within(act1).getByText(/canon dslr & studio lighting/i)).toBeInTheDocument();
    expect(within(act1).getByText(/5-hour session · unli prints/i)).toBeInTheDocument();
    expect(within(act1).getByText(/₱4,000/)).toBeInTheDocument();
    expect(within(act1).getByText(/10 curated cebu celebrations/i)).toBeInTheDocument();
    expect(within(act1).getByRole('link', { name: /check availability/i })).toHaveAttribute(
      'href',
      '/book',
    );
    expect(within(act1).getByRole('link', { name: /view portfolio/i })).toHaveAttribute(
      'href',
      '/portfolio',
    );

    const showcase = within(act1).getByRole('region', {
      name: /featured empress photobooth event and print showcase/i,
    });
    expect(
      within(showcase).getByRole('link', { name: /view gallery/i }),
    ).toHaveAttribute('href', '/portfolio/uc-tourism-masquerade-ball');

    // Clicking the hero slide previews in Lightbox on `/` instead of exiting
    fireEvent.click(
      within(showcase).getByRole('button', {
        name: /preview photos from college of tourism masquerade ball/i,
      }),
    );
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // Next slide advances to Shanen Turns 18
    fireEvent.click(within(showcase).getByRole('button', { name: /next slide/i }));
    expect(
      await within(showcase).findByText('Shanen Turns 18'),
    ).toBeInTheDocument();
    expect(
      within(showcase).getByRole('link', { name: /view gallery/i }),
    ).toHaveAttribute('href', '/portfolio/shanen-turns-18');

    // Pause / Resume toggle switches label cleanly
    const resumeBtn = within(showcase).getByRole('button', { name: /resume showcase/i });
    fireEvent.click(resumeBtn);
    expect(
      within(showcase).getByRole('button', { name: /pause showcase/i }),
    ).toBeInTheDocument();
  });

  it('Act 01 HeroShowcase falls back to PrintStripDiagram when all scene images fail', async () => {
    const { container } = renderHomePage();
    const act1 = container.querySelectorAll('main > section')[0] as HTMLElement;

    for (let i = 0; i < 4; i += 1) {
      const sceneBtn = await within(act1).findByRole('button', {
        name: /preview photos from/i,
      });
      const prevLabel = sceneBtn.getAttribute('aria-label');
      const img = within(sceneBtn).getByRole('img');
      fireEvent.error(img);
      if (i < 3) {
        await waitFor(() => {
          const next = within(act1).queryByRole('button', {
            name: /preview photos from/i,
          });
          expect(next?.getAttribute('aria-label')).not.toBe(prevLabel);
        });
      }
    }

    expect(await within(act1).findByText(/print specimen/i)).toBeInTheDocument();
    expect(within(act1).getByText(/single strip \(1×4\)/i)).toBeInTheDocument();
    expect(within(act1).getByText(/twin sheet \(2×8 → 1×4\)/i)).toBeInTheDocument();
  });

  it('Act 02 Experience renders all 4 curated stages with polished documentation photos (stacked mobile)', () => {
    const { container } = renderHomePage();
    const act2 = container.querySelectorAll('main > section')[1] as HTMLElement;

    const expectedSrcs = [
      '/gallery/documentations/doc-uc-tourism-01.webp',
      '/gallery/documentations/doc-css-akwe-01.webp',
      '/gallery/documentations/doc-epsilon-eridani-02.webp',
      '/gallery/documentations/doc-uc-tourism-03.webp',
    ];
    const stageImgs = Array.from(act2.querySelectorAll('img')).map((img) =>
      img.getAttribute('src'),
    );
    expect(stageImgs).toEqual(expectedSrcs);
    expect(act2.className).not.toContain('lg:min-h-[210svh]');
  });

  it('Act 02 Experience renders desktop sticky 210svh mode when matchMedia matches (min-width: 1024px)', () => {
    mockMatchMedia({ desktop: true, twoColumn: true, reducedMotion: false });
    const { container } = renderHomePage();
    const act2 = container.querySelectorAll('main > section')[1] as HTMLElement;

    expect(act2.className).toContain('lg:min-h-[210svh]');
    expect(act2.querySelector('.sticky')).toBeInTheDocument();
  });

  it('Act 03 What\'s Included renders all 3 pillars and clean doc-shanen-03.webp photo', () => {
    const { container } = renderHomePage();
    const act3 = container.querySelectorAll('main > section')[2] as HTMLElement;

    expect(act3).toHaveAttribute('data-surface', 'dark');
    expect(within(act3).getByText('2×8 (1×4 Cut) & 4×6 Formats')).toBeInTheDocument();
    expect(within(act3).getByText('QR Timelapse & Soft Copies')).toBeInTheDocument();
    expect(within(act3).getByText('Custom Strip Designs & Revisions')).toBeInTheDocument();
    expect(within(act3).getByText(/₱4,000 for 5 hours/i)).toBeInTheDocument();
    expect(within(act3).getByRole('img')).toHaveAttribute(
      'src',
      '/gallery/documentations/doc-shanen-03.webp',
    );
    expect(within(act3).getByRole('link', { name: /view all services/i })).toHaveAttribute(
      'href',
      '/services',
    );
  });

  it('Act 04 Prints renders PrintStripDiagram (1×4 & 2×8) + FEATURED_SOFT_COPIES and opens/closes Lightbox', async () => {
    const { container } = renderHomePage();
    const act4 = container.querySelectorAll('main > section')[3] as HTMLElement;

    expect(within(act4).getByText(/standard print formats/i)).toBeInTheDocument();
    expect(within(act4).getByText('1×4 Strip')).toBeInTheDocument();
    expect(within(act4).getByText('2×8')).toBeInTheDocument();
    expect(within(act4).getByText('→ 1×4')).toBeInTheDocument();
    expect(within(act4).getByText('4×6 Card')).toBeInTheDocument();

    const cardButtons = within(act4).getAllByRole('button', { name: /^view /i });
    expect(cardButtons).toHaveLength(FEATURED_SOFT_COPIES.length);

    fireEvent.click(cardButtons[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('Act 05 Memories showcases all 10 curated events and swaps cleanly to live Supabase events', () => {
    const firstRender = renderHomePage();
    const act5 = firstRender.container.querySelectorAll('main > section')[4] as HTMLElement;

    expect(within(act5).getByText(/more events covered/i)).toBeInTheDocument();
    expect(within(act5).getByText(/10 total events/i)).toBeInTheDocument();
    for (const event of CURATED_DOCUMENTATION_EVENTS) {
      const link = within(act5)
        .getAllByRole('link')
        .find((el) => el.getAttribute('href') === `/portfolio/${event.slug}`);
      expect(link, `Missing homepage link for ${event.slug}`).toBeDefined();
    }
    firstRender.unmount();

    mockUsePortfolio.mockReturnValue({
      events: SAMPLE_DYNAMIC_EVENTS,
      filter: 'All',
      setFilter: vi.fn(),
      isLoading: false,
      error: null,
      source: 'supabase',
      reload: vi.fn(),
    });
    const liveRender = renderHomePage();
    const liveAct5 = liveRender.container.querySelectorAll('main > section')[4] as HTMLElement;
    expect(
      within(liveAct5).getByRole('link', {
        name: /view event gallery for dynamic gala night/i,
      }),
    ).toHaveAttribute('href', '/portfolio/dynamic-gala-night');
    expect(within(liveAct5).queryByText(/more events covered/i)).not.toBeInTheDocument();
  });

  it('Act 05 Memories shows retryable alert calling reload on error', () => {
    const reload = vi.fn();
    mockUsePortfolio.mockReturnValue({
      events: [],
      filter: 'All',
      setFilter: vi.fn(),
      isLoading: false,
      error: 'Network request failed.',
      source: 'error',
      reload,
    });

    const { container } = renderHomePage();
    const act5 = container.querySelectorAll('main > section')[4] as HTMLElement;
    const alert = within(act5).getByRole('alert');
    fireEvent.click(within(alert).getByRole('button', { name: /try again/i }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('Act 06 Invitation renders Check Availability primary CTA and clickable social links', () => {
    const { container } = renderHomePage();
    const act6 = container.querySelectorAll('main > section')[5] as HTMLElement;

    expect(
      within(act6).getByRole('link', { name: /check availability/i }),
    ).toHaveAttribute('href', '/book');
    expect(
      within(act6).getByRole('link', { name: /facebook \(@empressnco\)/i }),
    ).toHaveAttribute('href', 'https://www.facebook.com/empressnco');
    expect(
      within(act6).getByRole('link', { name: /instagram \(@_empressco\)/i }),
    ).toHaveAttribute('href', 'https://www.instagram.com/_empressco');
  });

  it('prefers-reduced-motion disables StoryProgress and desktop pinned track', () => {
    mockReducedMotion = true;
    mockMatchMedia({ desktop: true, twoColumn: true, reducedMotion: true });
    const { container } = renderHomePage({ reducedMotion: true });

    expect(
      container.querySelector('div.fixed.h-\\[2px\\].origin-left.bg-gold'),
    ).not.toBeInTheDocument();

    const act2 = container.querySelectorAll('main > section')[1] as HTMLElement;
    expect(act2.className).not.toContain('lg:min-h-[210svh]');
    expect(act2.querySelector('.sticky')).not.toBeInTheDocument();
  });
});
