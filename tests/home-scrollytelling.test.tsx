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

describe('HomePage 6-Act Cinematic Scrollytelling', () => {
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

  it('renders all 6 acts cleanly with a single h1 and zero duplicated sections', () => {
    const { container } = renderHomePage();

    const sections = container.querySelectorAll('main > section');
    expect(sections).toHaveLength(6);

    // Exactly one h1 on the page
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    // Each act heading appears exactly once (no duplicated studio/portfolio/services/booking sections)
    expect(screen.getAllByText(/every moment,/i)).toHaveLength(1);
    expect(screen.getAllByText(/quiet design for/i)).toHaveLength(1);
    expect(screen.getAllByText(/print strips &/i)).toHaveLength(1);
    expect(screen.getAllByText(/moments in/i)).toHaveLength(1);
    expect(screen.getAllByText(/crafted formats,/i)).toHaveLength(1);
    expect(screen.getAllByText(/planning a gathering/i)).toHaveLength(1);

    // Story progress bar is rendered when motion is allowed
    expect(
      container.querySelector('div.fixed.h-\\[2px\\].origin-left.bg-gold'),
    ).toBeInTheDocument();

    // Document title is set
    expect(document.title).toBe(
      'EMPress and Co. — Minimalist Photobooth Studio in Cebu',
    );
  });

  it('Act 01 Opening preserves headline, CTAs, eager high-priority hero image, and onError PrintStripDiagram fallback when all visible strips fail', () => {
    const { container } = renderHomePage();
    const act1 = container.querySelectorAll('main > section')[0] as HTMLElement;

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /every moment,\s*worth keeping\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /inquire now/i })).toHaveAttribute(
      'href',
      '/book',
    );
    expect(
      screen.getByRole('link', { name: /view portfolio/i }),
    ).toHaveAttribute('href', '/portfolio');

    const orbitRegion = screen.getByRole('region', {
      name: /orbiting showcase of empress and co\. photobooth strips/i,
    });
    const stripImgs = within(orbitRegion).getAllByRole('img');
    expect(stripImgs).toHaveLength(4);

    // Primary strip keeps eager high-priority loading; secondary strips lazy load
    const heroImg = screen.getByAltText(
      /2×8 twin photobooth strip from a masquerade ball showing a smiling guest in a black asymmetric evening gown/i,
    );
    expect(heroImg).toHaveAttribute('loading', 'eager');
    expect(heroImg).toHaveAttribute('fetchpriority', 'high');
    expect(heroImg).toHaveAttribute('decoding', 'sync');

    for (const img of stripImgs) {
      if (img !== heroImg) {
        expect(img).toHaveAttribute('loading', 'lazy');
        expect(img).not.toHaveAttribute('fetchpriority');
        expect(img).toHaveAttribute('decoding', 'async');
      }
    }

    // Failing only the primary strip leaves remaining strips intact (no premature fallback)
    fireEvent.error(heroImg);
    expect(
      screen.queryByAltText(
        /2×8 twin photobooth strip from a masquerade ball showing a smiling guest in a black asymmetric evening gown/i,
      ),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/print specimen/i)).not.toBeInTheDocument();
    expect(within(orbitRegion).getAllByRole('img')).toHaveLength(3);

    // Failing all remaining visible strips triggers Print Specimen diagram fallback (1×4 & 2×8)
    for (const img of within(orbitRegion).getAllByRole('img')) {
      fireEvent.error(img);
    }

    expect(
      screen.queryByRole('region', {
        name: /orbiting showcase of empress and co\. photobooth strips/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /pause orbit|resume orbit/i }),
    ).not.toBeInTheDocument();
    expect(within(act1).getByText(/print specimen/i)).toBeInTheDocument();
    expect(within(act1).getByText(/single strip \(1×4\)/i)).toBeInTheDocument();
    expect(within(act1).getByText(/twin sheet \(2×8 → 1×4\)/i)).toBeInTheDocument();
  });

  it('Act 01 Memory Orbit renders responsive strip counts (4 mobile, 5 tablet, 6 desktop) with authentic /portfolio links and Pause/Resume toggle', () => {
    const expectedAllLinks = [
      {
        name: /view college of tourism masquerade ball/i,
        href: '/portfolio/uc-tourism-masquerade-ball',
      },
      { name: /view shanen turns 18/i, href: '/portfolio/shanen-turns-18' },
      {
        name: /view shs photobooth coverage/i,
        href: '/portfolio/shs-photobooth-coverage',
      },
      { name: /view pice cup 26\/27/i, href: '/portfolio/pice-cup-26-27' },
      {
        name: /view psychology enchanted reverie/i,
        href: '/portfolio/psychology-enchanted-reverie',
      },
      {
        name: /view kff foundation 29th anniversary/i,
        href: '/portfolio/kff-foundation-29th-anniversary',
      },
    ];

    // Mobile (<640px): 4 strips
    mockMatchMedia({ desktop: false, twoColumn: false, reducedMotion: false });
    const mobileRender = renderHomePage();
    const mobileOrbit = screen.getByRole('region', {
      name: /orbiting showcase of empress and co\. photobooth strips/i,
    });
    expect(within(mobileOrbit).getAllByRole('link')).toHaveLength(4);
    for (const linkDef of expectedAllLinks.slice(0, 4)) {
      expect(within(mobileOrbit).getByRole('link', { name: linkDef.name })).toHaveAttribute(
        'href',
        linkDef.href,
      );
    }
    mobileRender.unmount();

    // Tablet (640px-1023px): 5 strips
    mockMatchMedia({ desktop: false, twoColumn: true, reducedMotion: false });
    const tabletRender = renderHomePage();
    const tabletOrbit = screen.getByRole('region', {
      name: /orbiting showcase of empress and co\. photobooth strips/i,
    });
    expect(within(tabletOrbit).getAllByRole('link')).toHaveLength(5);
    for (const linkDef of expectedAllLinks.slice(0, 5)) {
      expect(within(tabletOrbit).getByRole('link', { name: linkDef.name })).toHaveAttribute(
        'href',
        linkDef.href,
      );
    }
    tabletRender.unmount();

    // Desktop (>=1024px): 6 strips + eager primary + lazy secondary + Pause/Resume toggle
    mockMatchMedia({ desktop: true, twoColumn: true, reducedMotion: false });
    renderHomePage();
    const desktopOrbit = screen.getByRole('region', {
      name: /orbiting showcase of empress and co\. photobooth strips/i,
    });
    const desktopLinks = within(desktopOrbit).getAllByRole('link');
    expect(desktopLinks).toHaveLength(6);
    for (const linkDef of expectedAllLinks) {
      expect(within(desktopOrbit).getByRole('link', { name: linkDef.name })).toHaveAttribute(
        'href',
        linkDef.href,
      );
    }

    const desktopImgs = within(desktopOrbit).getAllByRole('img');
    expect(desktopImgs).toHaveLength(6);
    expect(desktopImgs[0]).toHaveAttribute('loading', 'eager');
    expect(desktopImgs[0]).toHaveAttribute('fetchpriority', 'high');
    for (const img of desktopImgs.slice(1)) {
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).not.toHaveAttribute('fetchpriority');
    }

    const toggleBtn = screen.getByRole('button', { name: /pause orbit/i });
    expect(toggleBtn).not.toHaveAttribute('aria-pressed');

    fireEvent.click(toggleBtn);
    const resumeBtn = screen.getByRole('button', { name: /resume orbit/i });
    expect(resumeBtn).not.toHaveAttribute('aria-pressed');

    fireEvent.click(resumeBtn);
    expect(screen.getByRole('button', { name: /pause orbit/i })).toBeInTheDocument();
  });

  it('Act 02 Experience renders all 4 narrative stages with verified /gallery/documentations/*.webp paths (stacked mobile)', () => {
    const { container } = renderHomePage();
    const act2 = container.querySelectorAll('main > section')[1];
    expect(act2).toBeDefined();

    const expectedStages = [
      {
        label: /01\s*·\s*the anticipation/i,
        src: '/gallery/documentations/doc-shanen-01.webp',
      },
      {
        label: /02\s*·\s*the moment/i,
        src: '/gallery/documentations/doc-shs-01.webp',
      },
      {
        label: /03\s*·\s*the selection/i,
        src: '/gallery/documentations/doc-shs-02.webp',
      },
      {
        label: /04\s*·\s*the keepsake/i,
        src: '/gallery/documentations/doc-em-carnivale-01.webp',
      },
    ];

    const stageImgs = Array.from(act2.querySelectorAll('img')).map((img) =>
      img.getAttribute('src'),
    );
    expect(stageImgs).toHaveLength(4);

    for (const stage of expectedStages) {
      expect(within(act2 as HTMLElement).getByText(stage.label)).toBeInTheDocument();
      expect(stageImgs).toContain(stage.src);
    }

    // Mobile/stacked mode must NOT mount pinned 260svh spacer
    expect(act2.className).not.toContain('lg:min-h-[260svh]');
  });

  it('Act 02 Experience renders desktop sticky crossfade mode when matchMedia matches (min-width: 1024px)', () => {
    mockMatchMedia({ desktop: true, twoColumn: true, reducedMotion: false });
    const { container } = renderHomePage();
    const act2 = container.querySelectorAll('main > section')[1] as HTMLElement;

    expect(act2.className).toContain('lg:min-h-[260svh]');
    expect(act2.querySelector('.sticky')).toBeInTheDocument();

    // All 4 unique documentation photos still mount exactly once in pinned mode
    const stageImgs = Array.from(act2.querySelectorAll('img')).map((img) =>
      img.getAttribute('src'),
    );
    expect(stageImgs).toEqual([
      '/gallery/documentations/doc-shanen-01.webp',
      '/gallery/documentations/doc-shs-01.webp',
      '/gallery/documentations/doc-shs-02.webp',
      '/gallery/documentations/doc-em-carnivale-01.webp',
    ]);

    // Decorative stage captions are hidden from assistive tech
    const captionTexts = within(act2).getAllByText(/live event documentation/i);
    expect(captionTexts).toHaveLength(4);
    for (const caption of captionTexts) {
      expect(caption.closest('p')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('Act 03 Prints renders PrintStripDiagram (1×4 & 2×8) + all 4 FEATURED_SOFT_COPIES and opens/closes Lightbox via Escape', async () => {
    const { container } = renderHomePage();
    const act3 = container.querySelectorAll('main > section')[2] as HTMLElement;

    expect(FEATURED_SOFT_COPIES).toHaveLength(4);

    // Verified print format specimen pair (1×4 and 2×8 → 1×4)
    expect(within(act3).getByText(/verified print formats/i)).toBeInTheDocument();
    expect(within(act3).getByText('1×4 Strip')).toBeInTheDocument();
    expect(within(act3).getAllByText('2×8 → 1×4')).toHaveLength(2);

    // All 4 featured soft copy cards render with verified paths
    const cardButtons = within(act3).getAllByRole('button');
    expect(cardButtons).toHaveLength(FEATURED_SOFT_COPIES.length);
    for (const item of FEATURED_SOFT_COPIES) {
      const escapedLabel = `view ${item.printFormat} from ${item.eventTitle}`.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&',
      );
      expect(
        within(act3).getByRole('button', {
          name: new RegExp(escapedLabel, 'i'),
        }),
      ).toBeInTheDocument();
    }

    // Open Lightbox on click
    fireEvent.click(cardButtons[0]);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    // Close Lightbox with Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');
  });

  it('Act 04 Memories renders dynamic usePortfolio events with /portfolio/:slug links', () => {
    mockUsePortfolio.mockReturnValue({
      events: SAMPLE_DYNAMIC_EVENTS,
      filter: 'All',
      setFilter: vi.fn(),
      isLoading: false,
      error: null,
      source: 'supabase',
      reload: vi.fn(),
    });

    const { container } = renderHomePage();
    const act4 = container.querySelectorAll('main > section')[3] as HTMLElement;

    expect(mockUsePortfolio).toHaveBeenCalledWith({
      featuredOnly: true,
      limit: 3,
    });

    expect(
      within(act4).getByRole('link', {
        name: /view event documentation for dynamic gala night/i,
      }),
    ).toHaveAttribute('href', '/portfolio/dynamic-gala-night');
    expect(
      within(act4).getByRole('link', {
        name: /view event documentation for dynamic debut evening/i,
      }),
    ).toHaveAttribute('href', '/portfolio/dynamic-debut-evening');
    expect(within(act4).queryByText(/more events covered/i)).not.toBeInTheDocument();
  });

  it('Act 04 Memories showcases all 10 major curated events when showing fallback data', () => {
    const { container } = renderHomePage();
    const act4 = container.querySelectorAll('main > section')[3] as HTMLElement;

    expect(CURATED_DOCUMENTATION_EVENTS).toHaveLength(10);
    expect(within(act4).getByText(/more events covered/i)).toBeInTheDocument();
    expect(within(act4).getByText(/10 total events/i)).toBeInTheDocument();

    for (const event of CURATED_DOCUMENTATION_EVENTS) {
      const link = within(act4)
        .getAllByRole('link')
        .find((el) => el.getAttribute('href') === `/portfolio/${event.slug}`);
      expect(link, `Missing homepage link for ${event.slug}`).toBeDefined();
    }
  });

  it('Act 04 Memories shows retryable role="alert" error card calling reload on Try Again click', () => {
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
    const act4 = container.querySelectorAll('main > section')[3] as HTMLElement;

    const alert = within(act4).getByRole('alert');
    expect(alert).toHaveTextContent(/unable to load featured highlights/i);
    expect(alert).toHaveTextContent(/network request failed\./i);

    const retryBtn = within(alert).getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('Act 05 Services renders all 3 pillars (01–03) and verified doc-epsilon-eridani-01.webp print-proof image', () => {
    const { container } = renderHomePage();
    const act5 = container.querySelectorAll('main > section')[4] as HTMLElement;

    expect(act5).toHaveAttribute('data-surface', 'dark');
    expect(within(act5).getByText('01')).toBeInTheDocument();
    expect(within(act5).getByText('2×8 (1×4 Cut) & 4×6 Formats')).toBeInTheDocument();
    expect(within(act5).getByText('02')).toBeInTheDocument();
    expect(within(act5).getByText('QR Timelapse & Soft Copies')).toBeInTheDocument();
    expect(within(act5).getByText('03')).toBeInTheDocument();
    expect(within(act5).getByText('Custom Strip Designs & Revisions')).toBeInTheDocument();

    const proofImg = within(act5).getByAltText(/epsilon eridani/i);
    expect(proofImg).toHaveAttribute(
      'src',
      '/gallery/documentations/doc-epsilon-eridani-01.webp',
    );
    expect(
      within(act5).getByRole('link', { name: /view all services/i }),
    ).toHaveAttribute('href', '/services');
  });

  it('Act 06 Invitation renders "Request a Quote / Book Us" linking to /book', () => {
    const { container } = renderHomePage();
    const act6 = container.querySelectorAll('main > section')[5] as HTMLElement;

    expect(
      within(act6).getByRole('link', { name: /request a quote \/ book us/i }),
    ).toHaveAttribute('href', '/book');
  });

  it('prefers-reduced-motion: reduce renders all 6 acts cleanly with NO StoryProgress bar and NO pinned 260svh spacer', () => {
    mockReducedMotion = true;
    mockMatchMedia({ desktop: true, twoColumn: true, reducedMotion: true });
    const { container } = renderHomePage({ reducedMotion: true });

    const sections = container.querySelectorAll('main > section');
    expect(sections).toHaveLength(6);

    // No fixed hairline StoryProgress indicator
    expect(
      container.querySelector('div.fixed.h-\\[2px\\].origin-left.bg-gold'),
    ).not.toBeInTheDocument();

    // No scroll cue in Act 01
    expect(screen.queryByText(/scroll to explore/i)).not.toBeInTheDocument();

    // Act 01 Memory Orbit renders balanced static composition with all 6 strips clickable and NO Pause button
    expect(
      screen.queryByRole('region', {
        name: /orbiting showcase of empress and co\. photobooth strips/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /pause orbit|resume orbit/i }),
    ).not.toBeInTheDocument();

    const staticShowcase = screen.getByLabelText(
      /selected empress and co\. photobooth keepsake strips/i,
    );
    const staticLinks = within(staticShowcase).getAllByRole('link');
    expect(staticLinks).toHaveLength(6);
    expect(staticLinks[0]).toHaveAttribute(
      'href',
      '/portfolio/uc-tourism-masquerade-ball',
    );
    expect(staticLinks[1]).toHaveAttribute('href', '/portfolio/shanen-turns-18');
    expect(staticLinks[2]).toHaveAttribute(
      'href',
      '/portfolio/shs-photobooth-coverage',
    );
    expect(staticLinks[3]).toHaveAttribute('href', '/portfolio/pice-cup-26-27');
    expect(staticLinks[4]).toHaveAttribute(
      'href',
      '/portfolio/psychology-enchanted-reverie',
    );
    expect(staticLinks[5]).toHaveAttribute(
      'href',
      '/portfolio/kff-foundation-29th-anniversary',
    );

    const staticImgs = within(staticShowcase).getAllByRole('img');
    expect(staticImgs).toHaveLength(6);
    expect(staticImgs[0]).toHaveAttribute('loading', 'eager');
    expect(staticImgs[0]).toHaveAttribute('fetchpriority', 'high');
    for (const img of staticImgs.slice(1)) {
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).not.toHaveAttribute('fetchpriority');
    }

    // No pinned spacer track in Act 02 even on desktop width
    const act2 = sections[1];
    expect(act2.className).not.toContain('lg:min-h-[260svh]');
    expect(act2.querySelector('.sticky')).not.toBeInTheDocument();

    // All 4 narrative stages remain fully readable in resting state
    expect(within(act2 as HTMLElement).getByText(/01\s*·\s*the anticipation/i)).toBeInTheDocument();
    expect(within(act2 as HTMLElement).getByText(/02\s*·\s*the moment/i)).toBeInTheDocument();
    expect(within(act2 as HTMLElement).getByText(/03\s*·\s*the selection/i)).toBeInTheDocument();
    expect(within(act2 as HTMLElement).getByText(/04\s*·\s*the keepsake/i)).toBeInTheDocument();

    // Primary headlines & CTAs remain readable
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /request a quote \/ book us/i }),
    ).toHaveAttribute('href', '/book');

    // Hairline gold rules in Act 04 and Act 06 rest fully drawn at scaleX(1)
    const act4Rule = sections[3].querySelector('.origin-left.bg-gold-muted');
    expect(act4Rule).toHaveStyle({ transform: 'scaleX(1)' });
    const act6Rule = sections[5].querySelector('.origin-center.bg-gold-muted');
    expect(act6Rule).toHaveStyle({ transform: 'scaleX(1)' });
  });
});
