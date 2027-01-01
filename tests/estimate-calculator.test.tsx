import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  buildBookUrlWithEstimate,
  calculatePackageEstimate,
  clampSessionHours,
  formatPhp,
  mapPreferredServiceToFormatId,
  mergeDiscountIntoNotes,
  parseDiscountParam,
} from '@/lib/pricing';
import { ServicesPage } from '@/pages/ServicesPage';
import { BookPage } from '@/pages/BookPage';
import { PREFERRED_SERVICE_OPTIONS } from '@/types';
import { submitBookingInquiry } from '@/services/bookingService';

vi.mock('@/services/bookingService', () => ({
  submitBookingInquiry: vi.fn(),
  generateReferenceCode: vi.fn(() => 'EMP-270101-CALC01'),
}));

vi.mock('@/services/availabilityService', () => ({
  fetchCalendarAvailability: vi.fn().mockResolvedValue({
    configured: false,
    timezone: 'Asia/Manila',
    sessionHours: 5,
    bufferMinutes: 90,
    maxEventsPerDay: 2,
    from: '2027-01-01',
    to: '2027-01-31',
    days: {},
    fetchedAt: '2027-01-01T00:00:00Z',
  }),
  clearAvailabilityCache: vi.fn(),
}));

const mockedSubmit = vi.mocked(submitBookingInquiry);

function getFutureIsoDate(daysAhead = 30): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fillValidBaseForm(overrides?: Partial<Record<string, string>>) {
  const values = {
    clientName: 'Jamie Lim',
    contactInfo: 'jamie@example.test',
    eventName: 'Campus Gala',
    eventType: 'University Events',
    eventDate: getFutureIsoDate(21),
    expectedGuests: '150',
    eventLocation: 'Cebu City',
    preferredService: PREFERRED_SERVICE_OPTIONS[0],
    additionalRequirements: 'Navy minimalist border',
    ...overrides,
  };

  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: values.clientName },
  });
  fireEvent.change(screen.getByLabelText(/email, phone, or handle/i), {
    target: { value: values.contactInfo },
  });
  fireEvent.change(screen.getByLabelText(/event title \/ theme/i), {
    target: { value: values.eventName },
  });
  fireEvent.change(screen.getByLabelText(/event type/i), {
    target: { value: values.eventType },
  });
  fireEvent.change(screen.getByLabelText(/event date/i), {
    target: { value: values.eventDate },
  });
  fireEvent.change(screen.getByLabelText(/expected guests/i), {
    target: { value: values.expectedGuests },
  });
  fireEvent.change(screen.getByLabelText(/venue \/ city in cebu/i), {
    target: { value: values.eventLocation },
  });
  fireEvent.change(screen.getByLabelText(/preferred print format/i), {
    target: { value: values.preferredService },
  });
  fireEvent.change(screen.getByLabelText(/additional notes/i), {
    target: { value: values.additionalRequirements },
  });

  return values;
}

describe('pricing domain module (src/lib/pricing.ts)', () => {
  it('computes standard, student, and crew-meal rates with non-stacking ₱3,500 floor', () => {
    expect(
      calculatePackageEstimate({ sessionHours: 5, discount: 'none', printFormat: '2x8' }),
    ).toMatchObject({
      sessionHours: 5,
      extendedHours: 0,
      basePhp: 4000,
      extensionPhp: 0,
      discountPhp: 0,
      estimatedTotalPhp: 4000,
      requiresCustomFormatQuote: false,
    });

    expect(
      calculatePackageEstimate({ sessionHours: 5, discount: 'student', printFormat: '2x8' }),
    ).toMatchObject({
      discountPhp: 500,
      estimatedTotalPhp: 3500,
      crewMealNote: null,
    });

    const crew = calculatePackageEstimate({
      sessionHours: 5,
      discount: 'crew-meals',
      printFormat: '4x6',
    });
    expect(crew.discountPhp).toBe(500);
    expect(crew.estimatedTotalPhp).toBe(3500);
    expect(crew.crewMealNote).toMatch(/3–5 personnel/i);
    expect(crew.requiresCustomFormatQuote).toBe(false);
    expect(crew.preferredServiceValue).toBe(PREFERRED_SERVICE_OPTIONS[1]);
  });

  it('computes extended hours (6–10 hrs) with and without preferential discount', () => {
    expect(
      calculatePackageEstimate({ sessionHours: 6, discount: 'none', printFormat: '2x8' })
        .estimatedTotalPhp,
    ).toBe(4500);
    expect(
      calculatePackageEstimate({ sessionHours: 7, discount: 'student', printFormat: '4x6' })
        .estimatedTotalPhp,
    ).toBe(4500);
    expect(
      calculatePackageEstimate({ sessionHours: 10, discount: 'none', printFormat: '2x8' })
        .estimatedTotalPhp,
    ).toBe(6500);
    expect(
      calculatePackageEstimate({ sessionHours: 10, discount: 'crew-meals', printFormat: 'custom' }),
    ).toMatchObject({
      extendedHours: 5,
      extensionPhp: 2500,
      discountPhp: 500,
      estimatedTotalPhp: 6000,
      requiresCustomFormatQuote: true,
      preferredServiceValue: PREFERRED_SERVICE_OPTIONS[2],
    });
  });

  it('clamps session hours safely and formats PHP amounts', () => {
    expect(clampSessionHours(3)).toBe(5);
    expect(clampSessionHours(12)).toBe(10);
    expect(clampSessionHours(7.4)).toBe(7);
    expect(clampSessionHours(Number.NaN)).toBe(5);
    expect(clampSessionHours(Number.POSITIVE_INFINITY)).toBe(5);
    expect(formatPhp(3500)).toBe('₱3,500');
    expect(formatPhp(6500)).toBe('₱6,500');
  });

  it('parses discount query param and maps preferred service options accurately', () => {
    expect(parseDiscountParam('student')).toBe('student');
    expect(parseDiscountParam(' CREW-MEALS ')).toBe('crew-meals');
    expect(parseDiscountParam('both')).toBe('none');
    expect(parseDiscountParam(null)).toBe('none');

    expect(mapPreferredServiceToFormatId(PREFERRED_SERVICE_OPTIONS[0])).toBe('2x8');
    expect(mapPreferredServiceToFormatId(PREFERRED_SERVICE_OPTIONS[1])).toBe('4x6');
    expect(mapPreferredServiceToFormatId(PREFERRED_SERVICE_OPTIONS[2])).toBe('custom');
    expect(mapPreferredServiceToFormatId(PREFERRED_SERVICE_OPTIONS[3])).toBe('custom');
    expect(mapPreferredServiceToFormatId(PREFERRED_SERVICE_OPTIONS[4])).toBe('2x8');
    expect(mapPreferredServiceToFormatId(undefined)).toBe('2x8');
  });

  it('builds /book URLs with estimate query params', () => {
    const standardUrl = buildBookUrlWithEstimate({
      sessionHours: 5,
      discount: 'none',
      printFormat: '2x8',
    });
    const parsedStd = new URL(standardUrl, 'https://empressweb.vercel.app');
    expect(parsedStd.pathname).toBe('/book');
    expect(parsedStd.searchParams.get('hours')).toBe('5');
    expect(parsedStd.searchParams.get('service')).toBe(PREFERRED_SERVICE_OPTIONS[0]);
    expect(parsedStd.searchParams.get('discount')).toBeNull();

    const customUrl = buildBookUrlWithEstimate({
      sessionHours: 8,
      discount: 'crew-meals',
      printFormat: '4x6',
    });
    const parsedCustom = new URL(customUrl, 'https://empressweb.vercel.app');
    expect(parsedCustom.searchParams.get('hours')).toBe('8');
    expect(parsedCustom.searchParams.get('service')).toBe(PREFERRED_SERVICE_OPTIONS[1]);
    expect(parsedCustom.searchParams.get('discount')).toBe('crew-meals');
  });

  it('merges rate preference tags cleanly without mutating standard notes, deduplicates, and caps at 1500 chars', () => {
    expect(mergeDiscountIntoNotes('  Keep it clean  ', 'none', 4000)).toBe('Keep it clean');
    expect(mergeDiscountIntoNotes('   ', 'none', 4000)).toBeUndefined();

    expect(mergeDiscountIntoNotes(undefined, 'student', 3500)).toBe(
      '[Rate Preference: Student Discount (−₱500) · Est. ₱3,500]',
    );

    const withNote = mergeDiscountIntoNotes(
      '[Rate Preference: Student Discount (−₱500) · Est. ₱3,500]\nWhite drapes please',
      'crew-meals',
      4000,
    );
    expect(withNote).toBe(
      '[Rate Preference: Crew Meal Option (−₱500, 3–5 personnel) · Est. ₱4,000]\nWhite drapes please',
    );

    const capped = mergeDiscountIntoNotes('x'.repeat(1500), 'student', 4500);
    expect(capped).toBeDefined();
    expect(capped!.length).toBeLessThanOrEqual(1500);
    expect(capped!.startsWith('[Rate Preference: Student Discount')).toBe(true);
  });
});

describe('ServicesPage PackageEstimateCalculator', () => {
  it('updates live total, shows custom-format quote note, enforces non-stacking radios, and passes params to /book', () => {
    render(
      <MemoryRouter>
        <ServicesPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/estimate your package rate\./i)).toBeInTheDocument();
    expect(
      screen.getByText(/student discount and crew-meal rate do not stack/i),
    ).toBeInTheDocument();

    const ctaLink = screen.getByRole('link', { name: /check availability with estimate/i });
    expect(ctaLink).toHaveAttribute('href', expect.stringContaining('hours=5'));

    // Select 7 hrs (+₱1,000 -> ₱5,000)
    fireEvent.click(screen.getByRole('button', { name: /7 hrs/i }));
    expect(screen.getByText('₱5,000')).toBeInTheDocument();

    // Select Student Discount (-₱500 -> ₱4,500)
    const studentRadio = screen.getByRole('radio', { name: /student discount/i });
    fireEvent.click(studentRadio);
    expect(studentRadio).toBeChecked();
    expect(screen.getByText('₱4,500')).toBeInTheDocument();

    // Switching to Crew Meal Option unchecks Student Discount (mutually exclusive)
    const crewRadio = screen.getByRole('radio', { name: /crew meal option/i });
    fireEvent.click(crewRadio);
    expect(crewRadio).toBeChecked();
    expect(studentRadio).not.toBeChecked();
    expect(screen.getByText('₱4,500')).toBeInTheDocument();

    // Selecting Borderless / Custom Format shows quote note
    fireEvent.click(screen.getByRole('radio', { name: /borderless \/ custom format/i }));
    expect(
      screen.getByText(/base estimate shown — custom sizes & borderless specs are quoted personally/i),
    ).toBeInTheDocument();

    const updatedHref = ctaLink.getAttribute('href') ?? '';
    const parsed = new URL(updatedHref, 'https://empressweb.vercel.app');
    expect(parsed.pathname).toBe('/book');
    expect(parsed.searchParams.get('hours')).toBe('7');
    expect(parsed.searchParams.get('discount')).toBe('crew-meals');
    expect(parsed.searchParams.get('service')).toBe(PREFERRED_SERVICE_OPTIONS[2]);
  });
});

describe('BookPage Estimate Prefill, Live Readout & Submission', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('prefills duration, print format, and student discount from URL and keeps inline estimate synced', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-270101-CALC01',
      message: 'Received.',
    });

    const params = new URLSearchParams({
      hours: '7',
      service: PREFERRED_SERVICE_OPTIONS[1],
      discount: 'student',
    });

    render(
      <MemoryRouter initialEntries={[`/book?${params.toString()}`]}>
        <BookPage />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText(/session duration/i)).toHaveValue('7');
    expect(screen.getByLabelText(/preferred print format/i)).toHaveValue(
      PREFERRED_SERVICE_OPTIONS[1],
    );
    expect(screen.getByRole('radio', { name: /student discount/i })).toBeChecked();
    expect(screen.getByText('Estimated Total: ₱4,500')).toBeInTheDocument();

    // Change format to custom -> shows custom quote note inline
    fireEvent.change(screen.getByLabelText(/preferred print format/i), {
      target: { value: PREFERRED_SERVICE_OPTIONS[2] },
    });
    expect(screen.getByText(/custom format quoted on inquiry/i)).toBeInTheDocument();

    // Change duration to 8 hrs -> ₱5,000 (4000 + 1500 - 500)
    fireEvent.change(screen.getByLabelText(/session duration/i), {
      target: { value: '8' },
    });
    expect(screen.getByText('Estimated Total: ₱5,000')).toBeInTheDocument();

    fillValidBaseForm({ preferredService: PREFERRED_SERVICE_OPTIONS[2] });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          sessionHours: 8,
          preferredService: PREFERRED_SERVICE_OPTIONS[2],
          additionalRequirements:
            '[Rate Preference: Student Discount (−₱500) · Est. ₱5,000]\nNavy minimalist border',
        }),
        expect.objectContaining({ referenceCode: 'EMP-270101-CALC01' }),
      );
    });

    // Reset clears discount back to Standard Rate
    fireEvent.click(await screen.findByRole('button', { name: /submit another inquiry/i }));
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /standard rate/i })).toBeChecked();
    });
    expect(screen.getByText('Estimated Total: ₱4,000')).toBeInTheDocument();
  }, 15000);

  it('submits unmodified notes when Standard Rate is selected', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-270101-CALC01',
      message: 'Received.',
    });

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('radio', { name: /standard rate/i })).toBeChecked();
    expect(screen.getByText('Estimated Total: ₱4,000')).toBeInTheDocument();

    fillValidBaseForm({ additionalRequirements: 'Plain notes only' });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          additionalRequirements: 'Plain notes only',
        }),
        expect.objectContaining({ referenceCode: 'EMP-270101-CALC01' }),
      );
    });
  });
});
