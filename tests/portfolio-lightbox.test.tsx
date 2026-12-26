import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PortfolioPage } from '@/pages/PortfolioPage';
import { Lightbox, type LightboxItem } from '@/components/ui/Lightbox';
import { PORTFOLIO_CATEGORIES, type PortfolioEvent } from '@/types';
import { fetchPublishedPortfolioEvents } from '@/services/portfolioService';

vi.mock('@/services/portfolioService', () => ({
  fetchPublishedPortfolioEvents: vi.fn(),
  fetchFeaturedPortfolioEvents: vi.fn(),
}));

const mockedFetchPublished = vi.mocked(fetchPublishedPortfolioEvents);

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

function renderPortfolioPage() {
  return render(
    <MemoryRouter>
      <PortfolioPage />
    </MemoryRouter>,
  );
}

describe('PortfolioPage & Lightbox', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

    expect(screen.getByLabelText(/loading portfolio galleries/i)).toHaveAttribute(
      'aria-busy',
      'true',
    );

    resolvePromise({ events: [], source: 'unconfigured' });
    await waitFor(() => {
      expect(screen.queryByLabelText(/loading portfolio galleries/i)).not.toBeInTheDocument();
    });
  });

  it('renders honest empty state with zero fabricated events or dates when unconfigured', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'unconfigured' });

    renderPortfolioPage();

    await waitFor(() => {
      expect(
        screen.getByText(/curated event galleries will appear here\./i),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/archive pending connection/i)).toBeInTheDocument();
    expect(screen.getAllByText(/awaiting curation/i)).toHaveLength(3);

    // Ensure no fabricated event dates (e.g. 2024/2025/2026 calendar dates) or testimonials appear
    const mainText = document.body.textContent ?? '';
    expect(mainText).not.toMatch(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}\b/);
    expect(mainText).not.toMatch(/testimonial|5\.0|stars|reviewed by/i);
  });

  it('renders all 6 filter tabs (All + 5 PORTFOLIO_CATEGORIES) and refetches on selection', async () => {
    mockedFetchPublished.mockResolvedValue({ events: [], source: 'supabase' });

    renderPortfolioPage();

    const tablist = screen.getByRole('tablist', { name: /filter portfolio by event category/i });
    const expectedTabs = ['All', ...PORTFOLIO_CATEGORIES];

    expectedTabs.forEach((label) => {
      expect(within(tablist).getByRole('tab', { name: label })).toBeInTheDocument();
    });

    expect(within(tablist).getByRole('tab', { name: 'All' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await waitFor(() => {
      expect(mockedFetchPublished).toHaveBeenCalledWith('All');
    });

    for (const category of PORTFOLIO_CATEGORIES) {
      fireEvent.click(within(tablist).getByRole('tab', { name: category }));
      expect(within(tablist).getByRole('tab', { name: category })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await waitFor(() => {
        expect(mockedFetchPublished).toHaveBeenCalledWith(category);
      });
      await waitFor(() => {
        expect(
          screen.getByText(new RegExp(`no published ${category.toLowerCase()} yet\\.`, 'i')),
        ).toBeInTheDocument();
      });
    }

    // "View All Categories" button resets filter back to All
    fireEvent.click(screen.getByRole('button', { name: /view all categories/i }));
    await waitFor(() => {
      expect(within(tablist).getByRole('tab', { name: 'All' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });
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

  it('opens Lightbox from PortfolioPage, displays captions/counter, navigates with ArrowRight/ArrowLeft, and closes with Escape', async () => {
    mockedFetchPublished.mockResolvedValue({
      events: SAMPLE_EVENTS,
      source: 'supabase',
    });

    renderPortfolioPage();

    const openTrigger = await screen.findByRole('button', {
      name: /view gallery for sample gallery a/i,
    });
    fireEvent.click(openTrigger);

    const dialog = await screen.findByRole('dialog', {
      name: /sample gallery a — photo viewer/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText('01 / 03')).toBeInTheDocument();
    expect(within(dialog).getByText('First sample print strip frame')).toBeInTheDocument();
    expect(within(dialog).getByText('Weddings & Celebrations')).toBeInTheDocument();
    expect(within(dialog).getByText('August 15, 2026')).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    // ArrowRight moves to photo 2
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('02 / 03')).toBeInTheDocument();
      expect(within(dialog).getByText('Second sample print strip frame')).toBeInTheDocument();
    });

    // ArrowRight moves to cover photo fallback of event B
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('03 / 03')).toBeInTheDocument();
      expect(within(dialog).getByText('Sample Gallery B')).toBeInTheDocument();
    });

    // ArrowRight wraps around to 01 / 03
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(within(dialog).getByText('01 / 03')).toBeInTheDocument();
    });

    // ArrowLeft wraps back to 03 / 03
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(within(dialog).getByText('03 / 03')).toBeInTheDocument();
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
});
