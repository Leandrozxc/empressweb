import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PortfolioPage } from '@/pages/PortfolioPage';
import { EventDocumentationPage } from '@/pages/EventDocumentationPage';
import { CURATED_DOCUMENTATION_EVENTS } from '@/data/curatedGallery';
import { Lightbox, type LightboxItem } from '@/components/ui/Lightbox';
import { GalleryImage } from '@/components/portfolio/GalleryImage';
import { PORTFOLIO_CATEGORIES, type PortfolioEvent } from '@/types';
import {
  fetchPortfolioEventBySlug,
  fetchPublishedPortfolioEvents,
} from '@/services/portfolioService';

vi.mock('@/services/portfolioService', () => ({
  fetchPublishedPortfolioEvents: vi.fn(),
  fetchFeaturedPortfolioEvents: vi.fn(),
  fetchPortfolioEventBySlug: vi.fn(),
}));

const mockedFetchPublished = vi.mocked(fetchPublishedPortfolioEvents);
const mockedFetchBySlug = vi.mocked(fetchPortfolioEventBySlug);

const SAMPLE_EVENTS: PortfolioEvent[] = [
  {
    id: 'evt-1',
    slug: 'sample-wedding',
    title: 'Sample Gallery A',
    category: 'Weddings & Celebrations',
    description: null,
    eventDate: '2026-08-15',
    location: 'Cebu City',
    coverImageUrl: 'https://example.invalid/cover-a.jpg',
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
    photos: [
      {
        id: 'photo-1',
        eventId: 'evt-1',
        url: 'https://example.invalid/photo-1.jpg',
        altText: 'First sample print strip frame',
        aspectRatio: 'portrait',
        displayOrder: 1,
        createdAt: '2026-08-16T00:00:00Z',
      },
      {
        id: 'photo-2',
        eventId: 'evt-1',
        url: 'https://example.invalid/photo-2.jpg',
        altText: 'Second sample print strip frame',
        aspectRatio: 'portrait',
        displayOrder: 2,
        createdAt: '2026-08-16T00:01:00Z',
      },
    ],
    createdAt: '2026-08-16T00:00:00Z',
    updatedAt: '2026-08-16T00:00:00Z',
  },
  {
    id: 'evt-2',
    slug: 'sample-corporate',
    title: 'Sample Gallery B',
    category: 'Corporate Events',
    description: null,
    eventDate: null,
    location: null,
    coverImageUrl: 'https://example.invalid/cover-b.jpg',
    isFeatured: false,
    isPublished: true,
    displayOrder: 2,
    photos: [],
    createdAt: '2026-08-17T00:00:00Z',
    updatedAt: '2026-08-17T00:00:00Z',
  },
];

function renderPortfolioPage(initialEntry = '/portfolio') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/portfolio/:slug" element={<EventDocumentationPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('PortfolioPage & Lightbox', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedFetchBySlug.mockResolvedValue({ event: null, source: 'unconfigured' });
  });

  it('renders loading skeleton before portfolio data resolves', async () => {
    let resolvePromise!: (value: { events: PortfolioEvent[]; source: 'unconfigured' }) => void;
    mockedFetchPublished.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePromise = resolve;
        }),
    );

    renderPortfolioPage();

    expect(screen.getByLabelText(/loading event documentations/i)).toHaveAttribute(
      'aria-busy',
      'true',
    );

    resolvePromise({ events: [], source: 'unconfigured' });
    await waitFor(() => {
      expect(screen.queryByLabelText(/loading event documentations/i)).not.toBeInTheDocument();
    });
  });

  it('renders all 10 curated events as uniform /portfolio/:slug links and keeps Soft Copies section separate', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage();

    await waitFor(() => {
      expect(screen.getByText('10 Events')).toBeInTheDocument();
      expect(screen.getByText('18 Prints')).toBeInTheDocument();
    });

    // Both separated curated sections render cleanly
    const docsHeading = screen.getByText('Event Documentations');
    const softHeading = screen.getByText('Curated Soft Copies');
    expect(docsHeading).toBeInTheDocument();
    expect(softHeading).toBeInTheDocument();
    expect(screen.getByText('4×6 Landscape Cards')).toBeInTheDocument();

    const docsSection = docsHeading.closest('section');
    const softSection = softHeading.closest('section');
    expect(docsSection).not.toBeNull();
    expect(softSection).not.toBeNull();

    // All 10 Event Documentation cards render uniform links & identical 5:4 frame containers
    expect(CURATED_DOCUMENTATION_EVENTS).toHaveLength(10);
    for (const event of CURATED_DOCUMENTATION_EVENTS) {
      const link = within(docsSection!).getByRole('link', {
        name: new RegExp(`view event documentation for ${event.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
      });
      expect(link).toHaveAttribute('href', `/portfolio/${event.slug}`);

      const article = link.closest('article');
      expect(article).not.toBeNull();
      expect(article!.className).toMatch(/\bh-full\b/);
      expect(article!.className).toMatch(/\bflex-col\b/);

      const isPortraitCover = event.photos[0]?.aspectRatio === 'portrait';
      const img = within(article!).getByRole('img');
      expect(img).toHaveAttribute('src', event.coverImageUrl);
      expect(img).toHaveAttribute('width', isPortraitCover ? '933' : '1600');
      expect(img).toHaveAttribute('height', isPortraitCover ? '1400' : '1280');
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('decoding', 'async');
      expect(img.className).toMatch(isPortraitCover ? /\bobject-contain\b/ : /\bobject-cover\b/);

      const frame = img.parentElement!;
      expect(frame.className).toMatch(/aspect-\[5\/4\]/);
      expect(frame.className).toMatch(/\brounded-xs\b/);
      expect(frame.className).toMatch(/\bborder-border-light\b/);
    }

    // 7 landscape live-event covers + 3 portrait strip event archive covers
    const docImgs = within(docsSection!).getAllByRole('img');
    expect(docImgs).toHaveLength(10);
    const liveDocSrcs = docImgs
      .map((img) => img.getAttribute('src') ?? '')
      .filter((src) => src.startsWith('/gallery/documentations/'));
    const stripEventSrcs = docImgs
      .map((img) => img.getAttribute('src') ?? '')
      .filter((src) => src.startsWith('/gallery/soft-copies/'));
    expect(liveDocSrcs).toHaveLength(7);
    expect(stripEventSrcs).toHaveLength(3);

    const softImgs = within(softSection!).getAllByRole('img');
    expect(softImgs).toHaveLength(18);
    softImgs.forEach((img) => {
      expect(img.getAttribute('src')).toMatch(/^\/gallery\/soft-copies\/.+\.webp$/);
      expect(img.getAttribute('src')).not.toContain('/documentations/');
    });

    // Representative curated Soft Copy cards (portrait 2×8 twin + landscape 4×6)
    expect(
      screen.getByRole('button', { name: /view 2×8 twin strip \(1×4\) from talisay city lgbt white party/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /view 4×6 landscape card from shanen turns 18/i }),
    ).toHaveLength(2);

    // Ensure no fabricated event dates, testimonials, or prices appear in DOM copy
    const mainText = document.body.textContent ?? '';
    expect(mainText).not.toMatch(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}\b/);
    expect(mainText).not.toMatch(/testimonial|5\.0|stars|reviewed by|₱/i);
  });

  it('renders all 6 filter buttons, refetches on selection, and filters both sections independently', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'supabase' });

    renderPortfolioPage();

    const filterGroup = screen.getByRole('group', { name: /filter portfolio by event category/i });
    const expectedFilters = ['All', ...PORTFOLIO_CATEGORIES];

    expectedFilters.forEach((label) => {
      expect(within(filterGroup).getByRole('button', { name: label })).toBeInTheDocument();
    });

    expect(within(filterGroup).getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith('All', expect.any(AbortSignal));
      expect(screen.getByText('10 Events')).toBeInTheDocument();
      expect(screen.getByText('18 Prints')).toBeInTheDocument();
    });

    // Birthdays has 1 Documentation event + 3 Soft Copies (1 portrait + 2 landscape)
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Birthdays' }));
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith('Birthdays', expect.any(AbortSignal));
      expect(screen.getByText('01 Event')).toBeInTheDocument();
      expect(screen.getByText('03 Prints')).toBeInTheDocument();
    });

    // Corporate Events has 1 event (KFF Foundation 29th Anniversary) + 2 Soft Copies
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Corporate Events' }));
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith(
        'Corporate Events',
        expect.any(AbortSignal),
      );
      expect(screen.getByText('01 Event')).toBeInTheDocument();
      expect(screen.getByText('02 Prints')).toBeInTheDocument();
    });

    // Weddings & Celebrations has 0 Documentations AND 0 Soft Copies
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Weddings & Celebrations' }));
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith(
        'Weddings & Celebrations',
        expect.any(AbortSignal),
      );
      expect(
        screen.getByText(/no weddings & celebrations documentations uploaded yet\./i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/no weddings & celebrations soft copies uploaded yet\./i),
      ).toBeInTheDocument();
    });

    // Remaining categories trigger refetches cleanly
    for (const category of ['University Events', 'Private Events'] as const) {
      fireEvent.click(within(filterGroup).getByRole('button', { name: category }));
      expect(within(filterGroup).getByRole('button', { name: category })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await waitFor(() => {
        expect(mockedFetchPublished).toHaveBeenCalledWith(category, expect.any(AbortSignal));
      });
    }

    // Return to Weddings & Celebrations and reset via "View All Categories"
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Weddings & Celebrations' }));
    const resetButtons = await screen.findAllByRole('button', { name: /view all categories/i });
    fireEvent.click(resetButtons[0]);
    await waitFor(() => {
      expect(within(filterGroup).getByRole('button', { name: 'All' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(screen.getByText('10 Events')).toBeInTheDocument();
      expect(screen.getByText('18 Prints')).toBeInTheDocument();
    });
  }, 15000);

  it('keeps Soft Copies strictly separate and opens its own Lightbox (18 items)', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage();

    const softCopyTrigger = await screen.findByRole('button', {
      name: /view 2×8 twin strip \(1×4\) from talisay city lgbt white party/i,
    });
    fireEvent.click(softCopyTrigger);

    const softDialog = await screen.findByRole('dialog', {
      name: /talisay city lgbt white party — photo viewer/i,
    });
    expect(within(softDialog).getByText('14 / 18')).toBeInTheDocument();
    expect(within(softDialog).getByText(/private events · 2×8 twin strip \(1×4\)/i)).toBeInTheDocument();
    expect(within(softDialog).getByRole('img').getAttribute('src')).toMatch(
      /^\/gallery\/soft-copies\//,
    );

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(softDialog).getByText('15 / 18')).toBeInTheDocument();
      expect(within(softDialog).getByText('KFF Foundation 29th Anniversary')).toBeInTheDocument();
      expect(within(softDialog).getByRole('img').getAttribute('src')).toMatch(
        /^\/gallery\/soft-copies\//,
      );
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('navigates from event cover to /portfolio/:slug, isolates only that event\'s 5 photos, runs Lightbox navigation, and returns to /portfolio', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage('/portfolio');

    const coverLink = await screen.findByRole('link', {
      name: /view event documentation for college of tourism masquerade ball/i,
    });
    fireEvent.click(coverLink);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /college of tourism masquerade ball/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/university events · 5 photos/i)).toBeInTheDocument();

    // Renders ONLY UC Tourism's 5 approved documentation photos (no other events, no Soft Copies)
    const galleryImgs = screen.getAllByRole('img');
    expect(galleryImgs).toHaveLength(5);
    galleryImgs.forEach((img) => {
      const src = img.getAttribute('src') ?? '';
      expect(src).toMatch(/^\/gallery\/documentations\/doc-uc-tourism-0[1-5]\.webp$/);
      expect(src).not.toContain('/soft-copies/');
    });

    // Clicking a photo opens Lightbox scoped to this event (01 / 05)
    fireEvent.click(screen.getByRole('button', { name: /open photo 1 of 5/i }));

    const dialog = await screen.findByRole('dialog', {
      name: /college of tourism masquerade ball — photo viewer/i,
    });
    expect(within(dialog).getByText('01 / 05')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('02 / 05')).toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(within(dialog).getByText('01 / 05')).toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(within(dialog).getByText('05 / 05')).toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');

    // "Back to Event Documentations" navigates back to /portfolio
    const backLinks = screen.getAllByRole('link', { name: /back to event documentations/i });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    backLinks.forEach((link) => expect(link).toHaveAttribute('href', '/portfolio'));

    fireEvent.click(backLinks[0]);
    expect(
      await screen.findByRole('heading', { level: 1, name: /event\s*portfolio\./i }),
    ).toBeInTheDocument();
  });

  it('renders only the 4 approved photos for em-carnivale-mineros-fiesta on its dedicated route', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage('/portfolio/em-carnivale-mineros-fiesta');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /carnivàle: the grand minero's fiesta/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/university events · 4 photos/i)).toBeInTheDocument();

    const galleryImgs = screen.getAllByRole('img');
    expect(galleryImgs).toHaveLength(4);
    galleryImgs.forEach((img) => {
      const src = img.getAttribute('src') ?? '';
      expect(src).toMatch(/^\/gallery\/documentations\/doc-em-carnivale-0[1-4]\.webp$/);
      expect(src).not.toContain('/soft-copies/');
    });

    fireEvent.click(screen.getByRole('button', { name: /open photo 1 of 4/i }));
    const dialog = await screen.findByRole('dialog', {
      name: /carnivàle: the grand minero's fiesta — photo viewer/i,
    });
    expect(within(dialog).getByText('01 / 04')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('renders portrait strip archives (psychology-enchanted-reverie) uncropped in aspect-[2/3] object-contain frames', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage('/portfolio/psychology-enchanted-reverie');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /psychology enchanted reverie/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/university events · 4 photos/i)).toBeInTheDocument();

    const galleryImgs = screen.getAllByRole('img');
    expect(galleryImgs).toHaveLength(4);
    galleryImgs.forEach((img) => {
      expect(img.getAttribute('src')).toMatch(/^\/gallery\/soft-copies\/psych-.+\.webp$/);
      expect(img.className).toMatch(/\bobject-contain\b/);
      expect(img.parentElement!.className).toMatch(/aspect-\[2\/3\]/);
    });
  });

  it('renders editorial not-found state with back link for invalid event slug', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage('/portfolio/does-not-exist');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /documentation\s*not found\./i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /back to event documentations/i }),
    ).toHaveAttribute('href', '/portfolio');
    expect(screen.getByRole('link', { name: /book your event/i })).toHaveAttribute(
      'href',
      '/book',
    );
  });

  it('renders error alert and retries fetch when "Try Again" is clicked', async () => {
    mockedFetchPublished
      .mockResolvedValueOnce({
        events: [],
        source: 'error',
        errorMessage: 'Unable to load portfolio events right now.',
      })
      .mockResolvedValueOnce({
        events: SAMPLE_EVENTS,
        source: 'supabase',
      });

    renderPortfolioPage();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /unable to load portfolio events right now\./i,
      );
    });

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByText('Sample Gallery A')).toBeInTheDocument();
      expect(screen.getByText('Sample Gallery B')).toBeInTheDocument();
    });
    expect(mockedFetchPublished).toHaveBeenCalledTimes(2);
  });

  it('opens Lightbox from EventDocumentationPage with live event data, displays captions/counter, navigates with ArrowRight/ArrowLeft, and closes with Escape', async () => {
    mockedFetchBySlug.mockResolvedValue({
      event: SAMPLE_EVENTS[0],
      source: 'supabase',
    });

    renderPortfolioPage('/portfolio/sample-wedding');

    const openTrigger = await screen.findByRole('button', {
      name: /open photo 1 of 2: first sample print strip frame/i,
    });
    fireEvent.click(openTrigger);

    const dialog = await screen.findByRole('dialog', {
      name: /sample gallery a — photo viewer/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText('01 / 02')).toBeInTheDocument();
    expect(within(dialog).getByText('First sample print strip frame')).toBeInTheDocument();
    expect(within(dialog).getByText('Weddings & Celebrations')).toBeInTheDocument();
    expect(within(dialog).getByText('Aug 15, 2026')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    // ArrowRight moves to photo 2
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('02 / 02')).toBeInTheDocument();
      expect(within(dialog).getByText('Second sample print strip frame')).toBeInTheDocument();
    });

    // ArrowRight wraps around to 01 / 02 (excludes Sample Gallery B)
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('01 / 02')).toBeInTheDocument();
    });

    // ArrowLeft wraps back to 02 / 02
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(within(dialog).getByText('02 / 02')).toBeInTheDocument();
    });

    // Escape closes Lightbox and unlocks body scroll
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');
  });

  it('closes Lightbox via close button and backdrop click', async () => {
    const items: LightboxItem[] = [
      {
        id: 'item-1',
        url: 'https://example.invalid/one.jpg',
        altText: 'Test frame caption',
        eventTitle: 'Test Frame',
        category: 'Birthdays',
      },
    ];
    const onClose = vi.fn();
    const onNavigate = vi.fn();

    render(
      <Lightbox items={items} currentIndex={0} onClose={onClose} onNavigate={onNavigate} />,
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /close photo viewer/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('PortfolioPage initializes filter from ?category= search param and preserves it on detail links', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage('/portfolio?category=Birthdays');

    const filterGroup = screen.getByRole('group', { name: /filter portfolio by event category/i });
    expect(within(filterGroup).getByRole('button', { name: 'Birthdays' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith('Birthdays', expect.any(AbortSignal));
      expect(screen.getByText('01 Event')).toBeInTheDocument();
    });

    const docsHeading = screen.getByText('Event Documentations');
    const docsSection = docsHeading.closest('section')!;
    const detailLink = within(docsSection).getByRole('link');
    expect(detailLink.getAttribute('href')).toMatch(/\?category=Birthdays$/);
  });

  it('PortfolioPage keeps honest empty state when live Supabase returns events for All but zero for a selected category', async () => {
    mockedFetchPublished
      .mockResolvedValueOnce({
        events: SAMPLE_EVENTS,
        source: 'supabase',
      })
      .mockResolvedValueOnce({
        events: [],
        source: 'supabase',
      });

    renderPortfolioPage('/portfolio');

    await waitFor(() => {
      expect(screen.getByText('Sample Gallery A')).toBeInTheDocument();
      expect(screen.getByText('02 Events')).toBeInTheDocument();
    });

    const filterGroup = screen.getByRole('group', { name: /filter portfolio by event category/i });
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Birthdays' }));

    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith('Birthdays', expect.any(AbortSignal));
      expect(
        screen.getByText(/no birthdays documentations uploaded yet\./i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText('00 Events')).toBeInTheDocument();
    const docsSection = screen.getByText('Event Documentations').closest('section')!;
    expect(within(docsSection).queryByText(/shanen turns 18/i)).not.toBeInTheDocument();
  });

  it('EventDocumentationPage shows loading skeleton, error alert with Retry reload, cover-only fallback, and preserves ?category= on Back link', async () => {
    let resolveLoading!: (value: { event: PortfolioEvent | null; source: 'supabase' }) => void;
    mockedFetchBySlug
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveLoading = resolve;
          }),
      )
      .mockResolvedValueOnce({
        event: null,
        source: 'error',
        errorMessage: 'Unable to load this event gallery right now.',
      })
      .mockResolvedValueOnce({
        event: SAMPLE_EVENTS[1], // cover-only event (photos: [])
        source: 'supabase',
      });

    renderPortfolioPage('/portfolio/sample-corporate?category=Corporate%20Events');

    // Loading skeleton
    expect(screen.getByLabelText(/loading event documentation/i)).toHaveAttribute(
      'aria-busy',
      'true',
    );

    // Resolve first call as error via a second test render so we test both cleanly
    resolveLoading({ event: null, source: 'supabase' });
    await waitFor(() => {
      expect(screen.queryByLabelText(/loading event documentation/i)).not.toBeInTheDocument();
    });

    // Not found state preserves ?category= on Back link
    expect(
      screen.getByRole('link', { name: /back to event documentations/i }),
    ).toHaveAttribute('href', '/portfolio?category=Corporate%20Events');

    // Re-render for Supabase error -> Retry -> cover-only event
    renderPortfolioPage('/portfolio/sample-corporate?category=Corporate%20Events');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to load this event gallery right now\./i);

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    await waitFor(() => {
      expect(mockedFetchBySlug).toHaveBeenCalledTimes(3);
      expect(
        screen.getByRole('heading', { level: 1, name: /sample gallery b/i }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/corporate events · 1 photo/i)).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute(
      'src',
      'https://example.invalid/cover-b.jpg',
    );
    const backLinks = screen.getAllByRole('link', { name: /back to event documentations/i });
    backLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', '/portfolio?category=Corporate%20Events');
    });
  });

  it('GalleryImage swaps broken image to ArchivePlaceholderFrame on error and resets when src changes', () => {
    const { rerender } = render(
      <GalleryImage src="https://example.invalid/broken.jpg" alt="Broken Event Photo" />,
    );

    const img = screen.getByRole('img', { name: 'Broken Event Photo' });
    fireEvent.error(img);

    expect(screen.getByText(/photograph temporarily unavailable\./i)).toBeInTheDocument();
    expect(screen.getByText('Broken Event Photo')).toBeInTheDocument();

    // Changing src resets error state and attempts to render the new image
    rerender(
      <GalleryImage src="https://example.invalid/fixed.jpg" alt="Fixed Event Photo" />,
    );
    expect(screen.getByRole('img', { name: 'Fixed Event Photo' })).toHaveAttribute(
      'src',
      'https://example.invalid/fixed.jpg',
    );
    expect(screen.queryByText(/photograph temporarily unavailable\./i)).not.toBeInTheDocument();
  });

  it('Lightbox traps Tab / Shift+Tab focus, announces active slide via aria-live="polite", and displays error fallback on image error', async () => {
    const items: LightboxItem[] = [
      {
        id: 'lb-1',
        url: 'https://example.invalid/lb-1.jpg',
        altText: 'Frame One',
        eventTitle: 'Focus Trap Event',
        category: 'Birthdays',
      },
      {
        id: 'lb-2',
        url: 'https://example.invalid/lb-2.jpg',
        altText: 'Frame Two',
        eventTitle: 'Focus Trap Event',
        category: 'Birthdays',
      },
    ];

    render(
      <Lightbox
        items={items}
        currentIndex={0}
        onClose={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    const dialog = screen.getByRole('dialog');
    const liveRegion = dialog.querySelector('[aria-live="polite"]');
    expect(liveRegion).not.toBeNull();
    expect(liveRegion).toHaveTextContent('Photo 1 of 2: Focus Trap Event');

    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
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

    // Image error renders accessible fallback inside Lightbox
    const img = within(dialog).getByRole('img', { name: 'Frame One' });
    fireEvent.error(img);
    expect(within(dialog).getByText(/image unavailable/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/this photograph could not be loaded right now\./i),
    ).toBeInTheDocument();
  });
});
