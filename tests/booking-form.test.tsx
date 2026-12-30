import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { BookPage } from '@/pages/BookPage';
import { bookingInquirySchema } from '@/hooks/useBookingForm';
import { submitBookingInquiry } from '@/services/bookingService';

vi.mock('@/services/bookingService', () => ({
  submitBookingInquiry: vi.fn(),
  generateReferenceCode: vi.fn(() => 'EMP-261230-IDEMP1'),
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

function getPastIsoDate(daysAgo = 5): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function renderBookPage(initialEntry = '/book') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <BookPage />
    </MemoryRouter>,
  );
}

function fillValidForm(overrides?: Partial<Record<string, string>>) {
  const values = {
    clientName: 'Alex Reyes',
    contactInfo: 'alex@example.test',
    eventName: 'Annual Campus Summit',
    eventType: 'University Events',
    eventDate: getFutureIsoDate(21),
    expectedGuests: '120',
    eventLocation: 'Cebu City Hall Annex',
    preferredService: '2×8 Twin Strips (Cut into Two 1×4 Keepsakes)',
    additionalRequirements: 'Custom university crest header',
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

describe('BookPage Inquiry Form', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders inquiry form BEFORE sidebar on mobile, social fast-lane, quick guest pills, and zero payment inputs', () => {
    renderBookPage('/book?type=Birthdays');

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email, phone, or handle/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event title \/ theme/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event type/i)).toHaveValue('Birthdays');
    expect(screen.getByLabelText(/event date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/expected guests/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/venue \/ city in cebu/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/preferred print format/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/additional notes/i)).toBeInTheDocument();

    const form = screen.getByRole('button', { name: /check availability/i }).closest('form')!;
    const formColumn = form.parentElement!;
    expect(formColumn.className).toContain('order-1');
    expect(formColumn.className).toContain('lg:order-2');

    // Quick 1-tap guest count pill populates expectedGuests
    fireEvent.click(screen.getByRole('button', { name: '150' }));
    expect(screen.getByLabelText(/expected guests/i)).toHaveValue(150);

    // Ensure zero payment / credit card / checkout fields exist
    const inputs = Array.from(form.querySelectorAll('input, select, textarea'));
    inputs.forEach((el) => {
      const id = (el.getAttribute('id') ?? '').toLowerCase();
      const name = (el.getAttribute('name') ?? '').toLowerCase();
      const ac = (el.getAttribute('autocomplete') ?? '').toLowerCase();
      expect(id).not.toMatch(/card|cvv|cvc|expir|billing|payment|gcash|paypal|stripe/);
      expect(name).not.toMatch(/card|cvv|cvc|expir|billing|payment|gcash|paypal|stripe/);
      expect(ac).not.toMatch(/cc-/);
    });
    expect(screen.getAllByText(/no payment is collected online/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/prefer instant chat\?/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /facebook \(@empressnco\)/i })).toHaveAttribute(
      'href',
      'https://www.facebook.com/empressnco',
    );
    expect(screen.getByRole('link', { name: /instagram: @_empressco/i })).toHaveAttribute(
      'href',
      'https://www.instagram.com/_empressco',
    );
    expect(screen.getByRole('link', { name: /tiktok: @_empressco/i })).toHaveAttribute(
      'href',
      'https://www.tiktok.com/@_empressco',
    );
    expect(screen.getByRole('link', { name: /\+63 916 734 7200/i })).toHaveAttribute(
      'href',
      'tel:+639167347200',
    );
    expect(screen.getByRole('link', { name: /empressco@gmail\.com/i })).toHaveAttribute(
      'href',
      'mailto:empressco@gmail.com',
    );
    expect(screen.getAllByText(/₱4,000/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/₱3,500/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/3–5 personnel/i).length).toBeGreaterThanOrEqual(1);
  });

  it('shows validation errors for the 7 required fields on empty submit and does not call submitBookingInquiry', async () => {
    renderBookPage();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(screen.getByText(/please enter your full name\./i)).toBeInTheDocument();
    });
    expect(
      screen.getByText(/please enter a valid email address, mobile number, or social handle\./i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/please enter the event name or occasion\./i)).not.toBeInTheDocument();
    expect(screen.getByText(/please select an event type\./i)).toBeInTheDocument();
    expect(screen.getByText(/please select a valid event date\./i)).toBeInTheDocument();
    expect(screen.getByText(/please enter the venue or city in cebu\./i)).toBeInTheDocument();
    expect(screen.getByText(/please enter an estimated guest count\./i)).toBeInTheDocument();
    expect(screen.getByText(/please select a preferred print format\./i)).toBeInTheDocument();

    expect(mockedSubmit).not.toHaveBeenCalled();
  });

  it('populates default eventName when optional Event Title / Theme is left blank', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261229-OPT001',
      message: 'Received.',
    });
    renderBookPage();
    fillValidForm({ eventName: '' });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          eventName: 'University Events Inquiry',
        }),
        expect.objectContaining({ referenceCode: 'EMP-261230-IDEMP1' }),
      );
    });
  });

  it('rejects additionalRequirements longer than 1500 characters', async () => {
    renderBookPage();

    fillValidForm({ additionalRequirements: 'a'.repeat(1501) });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/additional notes must be 1,500 characters or fewer\./i),
      ).toBeInTheDocument();
    });
    expect(mockedSubmit).not.toHaveBeenCalled();
  });

  it('rejects expectedGuests <= 0, > 5000, and non-integers', async () => {
    renderBookPage();

    fillValidForm({ expectedGuests: '0' });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
    await waitFor(() => {
      expect(screen.getByText(/guest count must be at least 1\./i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/expected guests/i), { target: { value: '-10' } });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
    await waitFor(() => {
      expect(screen.getByText(/guest count must be at least 1\./i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/expected guests/i), { target: { value: '5001' } });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/please enter a guest count of 5,000 or fewer\./i),
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/expected guests/i), { target: { value: '25.5' } });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));
    await waitFor(() => {
      expect(screen.getByText(/guest count must be a whole number\./i)).toBeInTheDocument();
    });

    expect(mockedSubmit).not.toHaveBeenCalled();
  });

  it('rejects past and invalid calendar rollover eventDates', async () => {
    renderBookPage();

    fillValidForm({ eventDate: getPastIsoDate(3) });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/please choose today or a future event date \(philippine time\)\./i),
      ).toBeInTheDocument();
    });
    expect(mockedSubmit).not.toHaveBeenCalled();

    const rolloverCheck = bookingInquirySchema.safeParse({
      clientName: 'Alex Reyes',
      contactInfo: 'alex@example.test',
      eventName: 'Annual Campus Summit',
      eventType: 'University Events',
      eventDate: '2099-02-31',
      eventLocation: 'Cebu City Hall Annex',
      expectedGuests: 120,
      preferredService: '2×8 Twin Strips (Cut into Two 1×4 Keepsakes)',
    });
    expect(rolloverCheck.success).toBe(false);
    if (!rolloverCheck.success) {
      expect(rolloverCheck.error.flatten().fieldErrors.eventDate).toContain(
        'Please choose today or a future event date (Philippine Time).',
      );
    }
  });

  it('submits valid inquiry and renders honest local-preview confirmation with reference ID', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'local-preview',
      referenceId: 'PREVIEW-261226-ABC123',
      message: 'Preview mode is active: your inquiry passed validation, but was not saved.',
    });

    renderBookPage();
    const values = fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmit).toHaveBeenCalledWith(
        {
          clientName: values.clientName,
          contactInfo: values.contactInfo,
          eventName: values.eventName,
          eventType: values.eventType,
          eventDate: values.eventDate,
          eventLocation: values.eventLocation,
          expectedGuests: 120,
          preferredService: values.preferredService,
          additionalRequirements: values.additionalRequirements,
        },
        expect.objectContaining({ referenceCode: 'EMP-261230-IDEMP1' }),
      );
    });

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(/preview mode submission/i);
    expect(status).toHaveTextContent('PREVIEW-261226-ABC123');
    expect(status).toHaveTextContent(/no live booking record was saved/i);
    expect(status).toHaveTextContent(/no email was sent/i);

    fireEvent.click(screen.getByRole('button', { name: /submit another inquiry/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /check availability/i })).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/full name/i)).toHaveValue('');
    expect(screen.getByLabelText(/preferred print format/i)).toHaveValue('');
    expect(screen.getByLabelText(/event type/i)).toHaveValue('');
  });

  it('renders live edge-function confirmation state with reference ID', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261226-99AA11',
      message: 'Thank you for inquiring with Empress and Co. Your request has been received.',
    });

    renderBookPage();
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(/inquiry received/i);
    expect(status).toHaveTextContent('EMP-261226-99AA11');
    expect(status).not.toHaveTextContent(/preview mode/i);
  });

  it('renders error banner on failed submission and supports retry', async () => {
    mockedSubmit
      .mockResolvedValueOnce({
        success: false,
        mode: 'edge-function',
        message: 'Temporary service error. Please try again.',
      })
      .mockResolvedValueOnce({
        success: true,
        mode: 'edge-function',
        referenceId: 'EMP-261226-RETRY1',
        message: 'Your inquiry has been received.',
      });

    renderBookPage();
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/we couldn’t submit your inquiry/i);
    expect(alert).toHaveTextContent(/temporary service error/i);

    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('EMP-261226-RETRY1');
    expect(mockedSubmit).toHaveBeenCalledTimes(2);
  });

  it('guards against rapid double submits while pending and sets aria-busy="true"', async () => {
    let resolveSubmit!: (value: {
      success: boolean;
      mode: 'edge-function';
      referenceId: string;
      message: string;
    }) => void;
    mockedSubmit.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    renderBookPage();
    fillValidForm();

    const submitBtn = screen.getByRole('button', { name: /check availability/i });
    const form = submitBtn.closest('form')!;

    fireEvent.submit(form);
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockedSubmit).toHaveBeenCalledTimes(1);
      expect(form).toHaveAttribute('aria-busy', 'true');
    });
    expect(submitBtn).toBeDisabled();

    resolveSubmit({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261228-ONCE01',
      message: 'Received once.',
    });

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('EMP-261228-ONCE01');
    expect(mockedSubmit).toHaveBeenCalledTimes(1);
  });

  it('maps server fieldErrors onto form inputs via aria-describedby', async () => {
    mockedSubmit.mockResolvedValue({
      success: false,
      mode: 'edge-function',
      message: 'Please review the highlighted fields and try again.',
      fieldErrors: {
        eventDate: 'Selected date is fully booked.',
      },
    });

    renderBookPage();
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/please review the highlighted fields/i);

    const dateInput = screen.getByLabelText(/event date/i);
    expect(dateInput).toHaveAttribute('aria-invalid', 'true');
    expect(dateInput).toHaveAttribute('aria-describedby', 'eventDate-error');
    const errorEl = document.getElementById('eventDate-error');
    expect(errorEl).toHaveTextContent('Selected date is fully booked.');
  });

  it('updates live character counter for additionalNotes', () => {
    renderBookPage();

    expect(screen.getByText('0 / 1,500')).toBeInTheDocument();

    const textarea = screen.getByLabelText(/additional notes/i);
    fireEvent.change(textarea, { target: { value: 'Navy and gold minimalist frame' } });
    expect(screen.getByText('30 / 1,500')).toBeInTheDocument();
  });

  it('moves focus to the confirmation card on successful submission', async () => {
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261228-FOCUS1',
      message: 'Your inquiry has been received.',
    });

    renderBookPage();
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    const status = await screen.findByRole('status');
    await waitFor(() => {
      expect(status).toHaveFocus();
    });
  });

  it('rejects 1-character eventName and trivially unreachable contactInfo values', async () => {
    renderBookPage();
    fillValidForm({ eventName: 'A', contactInfo: 'abc' });

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/event title must be at least 2 characters, or leave it blank\./i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/please enter a valid email address, mobile number, or social handle\./i),
      ).toBeInTheDocument();
    });
    expect(mockedSubmit).not.toHaveBeenCalled();

    // Also test 5-char non-email/non-phone/non-@handle string
    fireEvent.change(screen.getByLabelText(/email, phone, or handle/i), {
      target: { value: 'hello' },
    });
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/please enter a valid email, mobile number \(7\+ digits\), or @handle/i),
      ).toBeInTheDocument();
    });
    expect(mockedSubmit).not.toHaveBeenCalled();
  });

  it('shows mobile 5-step process above form, non-confirmation notice, submitted summary, and error fallbacks', async () => {
    mockedSubmit
      .mockResolvedValueOnce({
        success: false,
        mode: 'edge-function',
        message: 'Network interrupted.',
      })
      .mockResolvedValueOnce({
        success: true,
        mode: 'edge-function',
        referenceId: 'EMP-261230-IDEMP1',
        message: 'Your inquiry has been received.',
      });

    renderBookPage();
    expect(screen.getByText(/5-step inquiry process/i)).toBeInTheDocument();
    expect(
      screen.getByText(/submitting this form checks availability and starts your quotation/i),
    ).toBeInTheDocument();

    const values = fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/or reach us directly/i);
    expect(alert.querySelector('a[href="tel:+639167347200"]')).not.toBeNull();
    expect(alert.querySelector('a[href="https://www.facebook.com/empressnco"]')).not.toBeNull();

    // Retry reuses the same referenceCode
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(/does not automatically reserve or confirm your date/i);
    expect(status).toHaveTextContent(values.eventDate);
    expect(status).toHaveTextContent(values.eventLocation);
    expect(status).toHaveTextContent(values.contactInfo);
    expect(mockedSubmit.mock.calls[0]?.[1]?.referenceCode).toBe(
      mockedSubmit.mock.calls[1]?.[1]?.referenceCode,
    );
  });

  it('ignores a second submit fired while aria-busy="true" is active mid-flight', async () => {
    let resolveSubmit!: (value: {
      success: boolean;
      mode: 'edge-function';
      referenceId: string;
      message: string;
    }) => void;
    mockedSubmit.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    renderBookPage();
    fillValidForm();

    const submitBtn = screen.getByRole('button', { name: /check availability/i });
    const form = submitBtn.closest('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(form).toHaveAttribute('aria-busy', 'true');
    });

    // Fire 2nd submit while request is actively pending
    fireEvent.submit(form);
    expect(mockedSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261230-MIDFLT',
      message: 'Received once.',
    });
    expect(await screen.findByRole('status')).toHaveTextContent('EMP-261230-MIDFLT');
    expect(mockedSubmit).toHaveBeenCalledTimes(1);
  });
});
