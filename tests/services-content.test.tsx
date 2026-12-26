import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ServicesPage } from '@/pages/ServicesPage';
import { AboutPage } from '@/pages/AboutPage';
import type { BookingInquiryInput } from '@/types';

const SAMPLE_INQUIRY: BookingInquiryInput = {
  clientName: 'Jordan Cruz',
  contactInfo: 'jordan@example.test',
  eventName: 'Year-End Gathering',
  eventType: 'Corporate Events',
  eventDate: '2027-01-20',
  eventLocation: 'IT Park, Cebu City',
  expectedGuests: 150,
  preferredService: '1×4 Print Strip Package',
  additionalRequirements: '  Company logo footer  ',
};

describe('ServicesPage & Content Integrity', () => {
  it('displays 1×4 and 2×6 formats, QR timelapse, custom frames, and "Available upon inquiry" with zero fabricated prices', () => {
    render(
      <MemoryRouter>
        <ServicesPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('1×4 Print Strip')).toBeInTheDocument();
    expect(screen.getByText('2×6 Print Strip')).toBeInTheDocument();
    expect(screen.getByText(/qr timelapse & soft copies/i)).toBeInTheDocument();
    expect(screen.getByText(/custom organization & event frames/i)).toBeInTheDocument();
    expect(screen.getAllByText(/available upon inquiry/i).length).toBeGreaterThanOrEqual(4);
    expect(screen.getByRole('link', { name: /request custom proposal/i })).toHaveAttribute(
      'href',
      '/book',
    );

    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/₱\s*\d|\$\s*\d|PHP\s*\d|USD\s*\d|\b\d{1,3},\d{3}\s*pesos?\b/i);
    expect(text).not.toMatch(/testimonial|5-star|lorem ipsum/i);
  });

  it('AboutPage avoids fabricated founder bios, press awards, or testimonials', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    const text = document.body.textContent ?? '';
    expect(text).toMatch(/cebu, philippines/i);
    expect(text).not.toMatch(/award-winning|featured in|founded by\s+[A-Z]|testimonial/i);
  });
});

describe('Service Layer — Unconfigured & Mocked Supabase', () => {
  afterEach(() => {
    vi.resetModules();
    vi.doUnmock('@/lib/supabase');
  });

  it('portfolioService returns empty unconfigured result without fabricating events', async () => {
    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: false,
      supabase: null,
    }));

    const { fetchPublishedPortfolioEvents, fetchFeaturedPortfolioEvents } = await import(
      '@/services/portfolioService'
    );

    const published = await fetchPublishedPortfolioEvents('All');
    expect(published).toEqual({ events: [], source: 'unconfigured' });

    const featured = await fetchFeaturedPortfolioEvents(3);
    expect(featured).toEqual({ events: [], source: 'unconfigured' });
  });

  it('portfolioService maps published events, sorts photos by display_order, and filters by category', async () => {
    const mockOrder = vi.fn();
    const mockEq = vi.fn();
    const mockLimit = vi.fn();
    const mockSelect = vi.fn();

    const queryResult = {
      data: [
        {
          id: 'ev-1',
          slug: 'event-one',
          title: 'Event One',
          category: 'Birthdays',
          description: 'Clean studio event',
          event_date: '2026-10-01',
          location: 'Cebu',
          cover_image_url: 'https://example.invalid/cover.jpg',
          is_featured: true,
          is_published: true,
          display_order: 1,
          created_at: '2026-10-02T00:00:00Z',
          updated_at: '2026-10-02T00:00:00Z',
          portfolio_photos: [
            {
              id: 'p-2',
              event_id: 'ev-1',
              url: 'https://example.invalid/2.jpg',
              alt_text: 'Second',
              aspect_ratio: 'portrait',
              width: 800,
              height: 1000,
              display_order: 2,
              created_at: '2026-10-02T00:02:00Z',
            },
            {
              id: 'p-1',
              event_id: 'ev-1',
              url: 'https://example.invalid/1.jpg',
              alt_text: 'First',
              aspect_ratio: 'portrait',
              width: 800,
              height: 1000,
              display_order: 1,
              created_at: '2026-10-02T00:01:00Z',
            },
          ],
        },
      ],
      error: null,
    };

    const builder = {
      select: mockSelect,
      eq: mockEq,
      order: mockOrder,
      limit: mockLimit,
      then: (resolve: (val: typeof queryResult) => void) => resolve(queryResult),
    };
    mockSelect.mockReturnValue(builder);
    mockEq.mockReturnValue(builder);
    mockOrder.mockReturnValue(builder);
    mockLimit.mockReturnValue(builder);

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: { from: vi.fn().mockReturnValue(builder) },
    }));

    const { fetchPublishedPortfolioEvents, fetchFeaturedPortfolioEvents } = await import(
      '@/services/portfolioService'
    );

    const res = await fetchPublishedPortfolioEvents('Birthdays');
    expect(res.source).toBe('supabase');
    expect(res.events).toHaveLength(1);
    expect(res.events[0].photos.map((p) => p.id)).toEqual(['p-1', 'p-2']);
    expect(mockEq).toHaveBeenCalledWith('is_published', true);
    expect(mockEq).toHaveBeenCalledWith('category', 'Birthdays');

    await fetchFeaturedPortfolioEvents(3);
    expect(mockEq).toHaveBeenCalledWith('is_featured', true);
    expect(mockLimit).toHaveBeenCalledWith(3);
  });

  it('portfolioService returns safe error state when Supabase query fails', async () => {
    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      then: (resolve: (val: { data: null; error: { message: string } }) => void) =>
        resolve({ data: null, error: { message: 'boom' } }),
    };

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: { from: vi.fn().mockReturnValue(builder) },
    }));

    const { fetchPublishedPortfolioEvents } = await import('@/services/portfolioService');
    const res = await fetchPublishedPortfolioEvents('All');
    expect(res.source).toBe('error');
    expect(res.events).toEqual([]);
    expect(res.errorMessage).toBeTruthy();
  });

  it('bookingService returns honest local-preview result when Supabase is unconfigured', async () => {
    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: false,
      supabase: null,
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY);

    expect(res.success).toBe(true);
    expect(res.mode).toBe('local-preview');
    expect(res.referenceId).toMatch(/^PREVIEW-\d{6}-[A-F0-9]{6}$/);
    expect(res.message).toMatch(/not saved to the server or emailed/i);
  });

  it('bookingService prefers edge-function submission and normalizes payload', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: {
        success: true,
        referenceId: 'EMP-261226-EDGE01',
        message: 'Saved via edge function.',
      },
      error: null,
    });
    const fromMock = vi.fn();

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY);

    expect(invokeMock).toHaveBeenCalledWith('submit-booking-inquiry', {
      body: {
        ...SAMPLE_INQUIRY,
        additionalRequirements: 'Company logo footer',
      },
    });
    expect(fromMock).not.toHaveBeenCalled();
    expect(res).toEqual({
      success: true,
      referenceId: 'EMP-261226-EDGE01',
      message: 'Saved via edge function.',
      mode: 'edge-function',
    });
  });

  it('bookingService returns 400 validation errors from edge function without falling back to direct insert', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response(
          JSON.stringify({
            success: false,
            message: 'Invalid date.',
            fieldErrors: { eventDate: 'Please provide a valid date.' },
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } },
        ),
      },
    });
    const fromMock = vi.fn();

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY);

    expect(fromMock).not.toHaveBeenCalled();
    expect(res.success).toBe(false);
    expect(res.mode).toBe('edge-function');
    expect(res.fieldErrors?.eventDate).toBe('Please provide a valid date.');
  });

  it('bookingService falls back to direct anon INSERT (no .select()) when edge function is unreachable', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: { name: 'FunctionsFetchError' },
    });
    const insertMock = vi.fn().mockResolvedValue({ error: null });
    const fromMock = vi.fn().mockReturnValue({ insert: insertMock });

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY);

    expect(fromMock).toHaveBeenCalledWith('booking_inquiries');
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        client_name: 'Jordan Cruz',
        contact_info: 'jordan@example.test',
        event_name: 'Year-End Gathering',
        event_type: 'Corporate Events',
        expected_guests: 150,
        status: 'new',
        admin_notes: null,
        additional_requirements: 'Company logo footer',
      }),
    );
    expect(res.success).toBe(true);
    expect(res.mode).toBe('supabase');
    expect(res.referenceId).toMatch(/^EMP-\d{6}-[A-F0-9]{6}$/);
  });

  it('bookingService returns failure result when fallback direct INSERT fails', async () => {
    const invokeMock = vi.fn().mockRejectedValue(new Error('Network down'));
    const insertMock = vi.fn().mockResolvedValue({ error: { message: 'RLS denied' } });
    const fromMock = vi.fn().mockReturnValue({ insert: insertMock });

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY);

    expect(res.success).toBe(false);
    expect(res.mode).toBe('supabase');
    expect(res.message).toMatch(/could not save your inquiry/i);
  });
});
