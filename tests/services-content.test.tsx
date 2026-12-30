import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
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
  preferredService: '2×8 Twin Strips (Cut into Two 1×4 Keepsakes)',
  additionalRequirements: '  Company logo footer  ',
};

describe('ServicesPage & Content Integrity', () => {
  it('displays Included in Every Booking, real print specimens, venue setup requirements, and zero fabricated prices', () => {
    render(
      <MemoryRouter>
        <ServicesPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByText(/included in every booking\./i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/transparent, straightforward pricing\./i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/₱4,000/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/₱3,500/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/\+ ₱500 every extended hour/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('heading', { level: 3, name: /student discount/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /crew meal option/i })).toBeInTheDocument();
    expect(screen.getAllByText(/3–5 personnel/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/weddings & celebrations/i)).toBeInTheDocument();
    expect(screen.getByText(/private parties & reunions/i)).toBeInTheDocument();
    expect(screen.getByText(/2×8 twin sheet \(1×4 cut\)/i)).toBeInTheDocument();
    expect(screen.getByText(/4×6 landscape keepsake card/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: /5-hour photobooth session & unli prints/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /instant digital soft copies/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /exclusive timelapse video/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: /layout of your choice & revisions/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/curated props \(limited selection\)/i)).toBeInTheDocument();
    expect(screen.getByText(/venue & setup requirements\./i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /check availability/i }).length).toBeGreaterThanOrEqual(2);

    // FAQ accordion expands and collapses
    const formatsFaqBtn = screen.getByRole('button', { name: /which print formats are available\?/i });
    expect(formatsFaqBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(formatsFaqBtn);
    expect(formatsFaqBtn).toHaveAttribute('aria-expanded', 'true');

    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/testimonial|5-star|lorem ipsum/i);
  });

  it('AboutPage introduces Empress and Co. parent company & Empress Photobooth without fabricated bios or testimonials', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    );

    const text = document.body.textContent ?? '';
    expect(text).toMatch(/cebu city, philippines/i);
    expect(text).toMatch(/parent company/i);
    expect(text).toMatch(/empress photobooth/i);
    expect(text).toMatch(/₱4,000/);
    expect(text).toMatch(/empressco@gmail\.com/i);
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

  it('bookingService prefers edge-function submission, passes referenceCode, and normalizes payload', async () => {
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
        referenceCode: expect.stringMatching(/^EMP-\d{6}-[A-F0-9]{6}$/),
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

  it('bookingService handles 200 response with success: false, message, and fieldErrors without fallback', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: {
        success: false,
        message: 'Unable to verify event details.',
        fieldErrors: { eventLocation: 'Please specify city.' },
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

    expect(fromMock).not.toHaveBeenCalled();
    expect(res).toEqual({
      success: false,
      mode: 'edge-function',
      message: 'Unable to verify event details.',
      fieldErrors: { eventLocation: 'Please specify city.' },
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

  it('bookingService handles 400 non-JSON response gracefully without falling back', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response('Bad Request', {
          status: 400,
          headers: { 'Content-Type': 'text/plain' },
        }),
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
    expect(res).toEqual({
      success: false,
      mode: 'edge-function',
      message: 'Please review your inquiry details and try again.',
      fieldErrors: undefined,
    });
  });

  it('bookingService returns service error (not validation message) on 401 without fallback', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response(JSON.stringify({ message: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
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
    expect(res.message).toMatch(/temporarily unavailable/i);
    expect(res.fieldErrors).toBeUndefined();
  });

  it('bookingService returns rate-limit error on 429 without fallback', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response(JSON.stringify({ message: 'Rate limit exceeded' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }),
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
    expect(res.message).toMatch(/too many requests/i);
  });

  it('bookingService does NOT fall back on 500 server error to prevent duplicate rows', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response(
          JSON.stringify({ message: 'Database write timed out.' }),
          { status: 500, headers: { 'Content-Type': 'application/json' } },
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
    expect(res.message).toBe('Database write timed out.');
  });

  it('bookingService falls back on 404 edge function and reuses the exact same referenceCode', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response('Not Found', { status: 404 }),
      },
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

    const invokedRef = invokeMock.mock.calls[0]?.[1]?.body?.referenceCode;
    expect(invokedRef).toMatch(/^EMP-\d{6}-[A-F0-9]{6}$/);
    expect(fromMock).toHaveBeenCalledWith('booking_inquiries');
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({ reference_code: invokedRef }),
    );
    expect(res.success).toBe(true);
    expect(res.mode).toBe('supabase');
    expect(res.referenceId).toBe(invokedRef);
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

    const invokedRef = invokeMock.mock.calls[0]?.[1]?.body?.referenceCode;
    expect(fromMock).toHaveBeenCalledWith('booking_inquiries');
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        reference_code: invokedRef,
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
    expect(res.referenceId).toBe(invokedRef);
  });

  it('bookingService treats 23505 on network-drop fallback as idempotent success without creating a duplicate row', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: { name: 'FunctionsRelayError' },
    });
    const insertMock = vi
      .fn()
      .mockResolvedValueOnce({ error: { code: '23505', message: 'duplicate key' } });
    const fromMock = vi.fn().mockReturnValue({ insert: insertMock });

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const res = await submitBookingInquiry(SAMPLE_INQUIRY, {
      referenceCode: 'EMP-261230-SAFE01',
    });

    expect(insertMock).toHaveBeenCalledTimes(1);
    expect(res.success).toBe(true);
    expect(res.mode).toBe('supabase');
    expect(res.referenceId).toBe('EMP-261230-SAFE01');
  });

  it('bookingService retries direct INSERT once on 23505 collision when falling back from 404 undeployed function', async () => {
    const invokeMock = vi.fn().mockResolvedValue({
      data: null,
      error: {
        name: 'FunctionsHttpError',
        context: new Response('Not Found', { status: 404 }),
      },
    });
    const insertMock = vi
      .fn()
      .mockResolvedValueOnce({ error: { code: '23505', message: 'duplicate key' } })
      .mockResolvedValueOnce({ error: null });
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

    expect(insertMock).toHaveBeenCalledTimes(2);
    const firstCode = insertMock.mock.calls[0]?.[0]?.reference_code;
    const secondCode = insertMock.mock.calls[1]?.[0]?.reference_code;
    expect(firstCode).toMatch(/^EMP-\d{6}-[A-F0-9]{6}$/);
    expect(secondCode).toMatch(/^EMP-\d{6}-[A-F0-9]{6}$/);
    expect(res.success).toBe(true);
    expect(res.mode).toBe('supabase');
    expect(res.referenceId).toBe(secondCode);
  });

  it('bookingService returns service error on 403 and validation errors on 422 without fallback', async () => {
    const fromMock = vi.fn();
    const invokeMock = vi
      .fn()
      .mockResolvedValueOnce({
        data: null,
        error: {
          name: 'FunctionsHttpError',
          context: new Response('Forbidden', { status: 403 }),
        },
      })
      .mockResolvedValueOnce({
        data: null,
        error: {
          name: 'FunctionsHttpError',
          context: new Response(
            JSON.stringify({
              success: false,
              message: 'Validation failed.',
              fieldErrors: { eventName: 'Too short.' },
            }),
            { status: 422, headers: { 'Content-Type': 'application/json' } },
          ),
        },
      });

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: {
        functions: { invoke: invokeMock },
        from: fromMock,
      },
    }));

    const { submitBookingInquiry } = await import('@/services/bookingService');
    const forbidden = await submitBookingInquiry(SAMPLE_INQUIRY);
    expect(forbidden.success).toBe(false);
    expect(forbidden.message).toMatch(/temporarily unavailable/i);

    const unproc = await submitBookingInquiry(SAMPLE_INQUIRY);
    expect(unproc.success).toBe(false);
    expect(unproc.fieldErrors?.eventName).toBe('Too short.');
    expect(fromMock).not.toHaveBeenCalled();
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

  it('portfolioService fetchPublishedPortfolioEvents handles thrown exceptions cleanly', async () => {
    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      then: () => {
        throw new Error('Network unreachable');
      },
    };

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: { from: vi.fn().mockReturnValue(builder) },
    }));

    const { fetchPublishedPortfolioEvents } = await import('@/services/portfolioService');
    const res = await fetchPublishedPortfolioEvents('All');
    expect(res).toEqual({
      events: [],
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    });
  });

  it('portfolioService clamps invalid limit in fetchFeaturedPortfolioEvents and handles portfolio_photos: null', async () => {
    const mockLimit = vi.fn();
    const queryResult = {
      data: [
        {
          id: 'ev-null-photos',
          slug: 'null-photos-event',
          title: 'Null Photos Event',
          category: 'Private Events',
          description: null,
          event_date: null,
          location: 'Cebu',
          cover_image_url: 'https://example.invalid/cover.jpg',
          is_featured: true,
          is_published: true,
          display_order: 1,
          created_at: '2026-10-02T00:00:00Z',
          updated_at: '2026-10-02T00:00:00Z',
          portfolio_photos: null,
        },
      ],
      error: null,
    };

    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: mockLimit,
      then: (resolve: (val: typeof queryResult) => void) => resolve(queryResult),
    };
    mockLimit.mockReturnValue(builder);

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: { from: vi.fn().mockReturnValue(builder) },
    }));

    const { fetchFeaturedPortfolioEvents } = await import('@/services/portfolioService');
    const res = await fetchFeaturedPortfolioEvents(-5);
    expect(mockLimit).toHaveBeenCalledWith(6);
    expect(res.source).toBe('supabase');
    expect(res.events).toHaveLength(1);
    expect(res.events[0].photos).toEqual([]);

    await fetchFeaturedPortfolioEvents(Number.NaN);
    expect(mockLimit).toHaveBeenLastCalledWith(6);

    await fetchFeaturedPortfolioEvents(3.9);
    expect(mockLimit).toHaveBeenLastCalledWith(3);
  });

  it('portfolioService fetchPortfolioEventBySlug covers happy path, not found, error, and abort', async () => {
    const maybeSingle = vi.fn();
    const abortSignal = vi.fn();
    const builder = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle,
      abortSignal,
    };
    abortSignal.mockReturnValue(builder);

    vi.doMock('@/lib/supabase', () => ({
      isSupabaseConfigured: true,
      supabase: { from: vi.fn().mockReturnValue(builder) },
    }));

    const { fetchPortfolioEventBySlug } = await import('@/services/portfolioService');

    // Happy path
    maybeSingle.mockResolvedValueOnce({
      data: {
        id: 'ev-slug',
        slug: 'my-slug',
        title: 'My Slug Event',
        category: 'Birthdays',
        description: null,
        event_date: '2026-09-12',
        location: 'Cebu',
        cover_image_url: 'https://example.invalid/cover.jpg',
        is_featured: false,
        is_published: true,
        display_order: 1,
        created_at: '2026-09-12T00:00:00Z',
        updated_at: '2026-09-12T00:00:00Z',
        portfolio_photos: null,
      },
      error: null,
    });
    const found = await fetchPortfolioEventBySlug('  my-slug  ');
    expect(found.source).toBe('supabase');
    expect(found.event?.slug).toBe('my-slug');
    expect(found.event?.photos).toEqual([]);
    expect(builder.eq).toHaveBeenCalledWith('slug', 'my-slug');

    // Not found
    maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    const missing = await fetchPortfolioEventBySlug('missing-slug');
    expect(missing).toEqual({ event: null, source: 'supabase' });

    // Error
    maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'DB error' },
    });
    const failed = await fetchPortfolioEventBySlug('error-slug');
    expect(failed.source).toBe('error');
    expect(failed.event).toBeNull();
    expect(failed.errorMessage).toMatch(/unable to load this event gallery/i);

    // Abort (pre-aborted signal returns without querying)
    const controller = new AbortController();
    controller.abort();
    maybeSingle.mockClear();
    const aborted = await fetchPortfolioEventBySlug('aborted-slug', controller.signal);
    expect(aborted).toEqual({ event: null, source: 'supabase' });
    expect(maybeSingle).not.toHaveBeenCalled();

    // Abort thrown mid-flight
    const midController = new AbortController();
    maybeSingle.mockImplementationOnce(async () => {
      midController.abort();
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    });
    const midAborted = await fetchPortfolioEventBySlug('mid-abort', midController.signal);
    expect(midAborted).toEqual({ event: null, source: 'supabase' });
  });
});
