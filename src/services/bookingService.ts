import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { BookingInquiryInput, BookingSubmissionResult } from '@/types';

function createRandomHex(byteLength: number): string {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(byteLength);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  return Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(byteLength * 2, '0')
    .toUpperCase();
}

function generateReferenceCode(prefix: 'EMP' | 'PREVIEW'): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  return `${prefix}-${yy}${mm}${dd}-${createRandomHex(3)}`;
}

function normalizePayload(input: BookingInquiryInput): BookingInquiryInput {
  const trimmedNotes = input.additionalRequirements?.trim();
  return {
    clientName: input.clientName.trim(),
    contactInfo: input.contactInfo.trim(),
    eventName: input.eventName.trim(),
    eventType: input.eventType,
    eventDate: input.eventDate.trim(),
    eventLocation: input.eventLocation.trim(),
    expectedGuests: Number(input.expectedGuests),
    preferredService: input.preferredService.trim(),
    additionalRequirements: trimmedNotes || undefined,
  };
}

interface EdgeErrorBody {
  success?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<keyof BookingInquiryInput, string>>;
}

export async function submitBookingInquiry(
  input: BookingInquiryInput
): Promise<BookingSubmissionResult> {
  const payload = normalizePayload(input);

  // Graceful preview fallback when Supabase env vars are not configured.
  // Never claims that an inquiry was persisted or an email was sent.
  if (!isSupabaseConfigured || !supabase) {
    return {
      success: true,
      mode: 'local-preview',
      referenceId: generateReferenceCode('PREVIEW'),
      message:
        'Preview mode is active: your inquiry passed validation, but it was not saved to the server or emailed because Supabase is not configured in this environment.',
    };
  }

  // 1. Preferred path: server-side validation, DB insert, and optional Resend notification.
  let shouldFallbackToDirectInsert = false;

  try {
    const { data, error } = await supabase.functions.invoke<BookingSubmissionResult>(
      'submit-booking-inquiry',
      { body: payload }
    );

    if (!error && data && data.success) {
      return {
        success: true,
        referenceId: data.referenceId,
        message:
          data.message ||
          'Thank you for inquiring with EMPress and Co. Your request has been received and our team will reach out shortly.',
        mode: 'edge-function',
      };
    }

    if (error) {
      const response = (error as { context?: Response }).context;

      if (response && typeof response.status === 'number') {
        if (response.status >= 400 && response.status < 500 && response.status !== 404) {
          let parsed: EdgeErrorBody | null = null;
          try {
            parsed = (await response.json()) as EdgeErrorBody;
          } catch {
            parsed = null;
          }

          return {
            success: false,
            mode: 'edge-function',
            message:
              parsed?.message ||
              'Please review your inquiry details and try again.',
            fieldErrors: parsed?.fieldErrors,
          };
        }
      }

      // Network/relay error, 404 (not deployed), or 5xx: fall back to direct insert.
      shouldFallbackToDirectInsert = true;
    }
  } catch {
    shouldFallbackToDirectInsert = true;
  }

  if (!shouldFallbackToDirectInsert) {
    return {
      success: false,
      mode: 'edge-function',
      message: 'We could not process your inquiry right now. Please try again shortly.',
    };
  }

  // 2. Fallback path: direct INSERT into booking_inquiries under strict anon RLS.
  // Do NOT chain .select() because anon has INSERT-only permission (no SELECT policy).
  const referenceCode = generateReferenceCode('EMP');

  try {
    const { error: insertError } = await supabase.from('booking_inquiries').insert({
      reference_code: referenceCode,
      client_name: payload.clientName,
      contact_info: payload.contactInfo,
      event_name: payload.eventName,
      event_type: payload.eventType,
      event_date: payload.eventDate,
      event_location: payload.eventLocation,
      expected_guests: payload.expectedGuests,
      preferred_service: payload.preferredService,
      additional_requirements: payload.additionalRequirements ?? null,
      status: 'new',
      admin_notes: null,
    });

    if (insertError) {
      return {
        success: false,
        mode: 'supabase',
        message:
          'We could not save your inquiry right now. Please double-check your details and try again.',
      };
    }

    return {
      success: true,
      referenceId: referenceCode,
      mode: 'supabase',
      message:
        'Thank you for inquiring with EMPress and Co. Your inquiry has been saved and our team will review it shortly.',
    };
  } catch {
    return {
      success: false,
      mode: 'supabase',
      message:
        'Unable to reach the inquiry service right now. Please check your connection and try again.',
    };
  }
}
