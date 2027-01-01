import * as supabaseModule from '@/lib/supabase';
import type { BookingInquiryInput, BookingSubmissionResult } from '@/types';

async function resolveSupabaseClient() {
  if (!supabaseModule.isSupabaseConfigured) return null;
  if (supabaseModule.supabase) return supabaseModule.supabase;
  const getter = (
    supabaseModule as {
      getSupabaseClient?: () => Promise<typeof supabaseModule.supabase>;
    }
  ).getSupabaseClient;
  if (typeof getter === 'function') {
    return getter();
  }
  return null;
}

function createRandomHex(byteLength: number): string {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = new Uint8Array(byteLength);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  let hex = '';
  for (let i = 0; i < byteLength; i += 1) {
    hex += Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, '0');
  }
  return hex.toUpperCase();
}

export function generateReferenceCode(prefix: 'EMP' | 'PREVIEW' = 'EMP'): string {
  const manilaIso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const [yyyy, mm, dd] = manilaIso.split('-');
  const yy = yyyy.slice(-2);
  return `${prefix}-${yy}${mm}${dd}-${createRandomHex(3)}`;
}

function normalizePayload(input: BookingInquiryInput): BookingInquiryInput {
  const trimmedNotes = input.additionalRequirements?.trim();
  const trimmedStartTime = input.eventStartTime?.trim();
  const normalized: BookingInquiryInput = {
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
  if (trimmedStartTime) {
    normalized.eventStartTime = trimmedStartTime;
  }
  if (typeof input.sessionHours === 'number' && Number.isInteger(input.sessionHours) && input.sessionHours >= 5) {
    normalized.sessionHours = input.sessionHours;
  }
  return normalized;
}

interface EdgeErrorBody {
  success?: boolean;
  message?: string;
  fieldErrors?: Partial<Record<keyof BookingInquiryInput, string>>;
}

async function readErrorBody(response: Response): Promise<EdgeErrorBody | null> {
  try {
    return (await response.clone().json()) as EdgeErrorBody;
  } catch {
    return null;
  }
}

export interface SubmitBookingOptions {
  referenceCode?: string;
  honeypot?: string;
}

export async function submitBookingInquiry(
  input: BookingInquiryInput,
  options?: SubmitBookingOptions,
): Promise<BookingSubmissionResult> {
  const payload = normalizePayload(input);
  const client = await resolveSupabaseClient();

  // Graceful preview fallback when Supabase env vars are not configured.
  // Never claims that an inquiry was persisted or an email was sent.
  if (!supabaseModule.isSupabaseConfigured || !client) {
    return {
      success: true,
      mode: 'local-preview',
      referenceId: generateReferenceCode('PREVIEW'),
      message:
        'Preview mode is active: your inquiry passed validation, but it was not saved to the server or emailed because Supabase is not configured in this environment.',
    };
  }

  // Reuse caller-supplied referenceCode across retries so network drops stay idempotent.
  const referenceCode = options?.referenceCode || generateReferenceCode('EMP');

  // Public inquiries submit exclusively through the rate-limited Edge Function.
  // Direct anon PostgREST INSERT on booking_inquiries is revoked for abuse protection.
  try {
    const requestBody: Record<string, unknown> = { ...payload, referenceCode };
    if (options?.honeypot) {
      requestBody.website = options.honeypot;
    }
    const { data, error } = await client.functions.invoke<BookingSubmissionResult>(
      'submit-booking-inquiry',
      { body: requestBody },
    );

    if (!error && data) {
      if (data.success) {
        return {
          success: true,
          referenceId: data.referenceId || referenceCode,
          message:
            data.message ||
            'Thank you for inquiring with Empress and Co. Your request has been received and our team will reach out shortly.',
          mode: 'edge-function',
        };
      }

      return {
        success: false,
        mode: 'edge-function',
        message:
          data.message ||
          'We could not process your inquiry right now. Please try again shortly.',
        fieldErrors: data.fieldErrors,
      };
    }

    if (error) {
      const errorName = (error as { name?: string }).name;
      const response = (error as { context?: Response }).context;

      if (response && typeof response.status === 'number') {
        const { status } = response;

        if (status === 400 || status === 422) {
          const parsed = await readErrorBody(response);
          return {
            success: false,
            mode: 'edge-function',
            message:
              parsed?.message ||
              'Please review your inquiry details and try again.',
            fieldErrors: parsed?.fieldErrors,
          };
        }

        if (status === 401 || status === 403) {
          return {
            success: false,
            mode: 'edge-function',
            message:
              'Booking service is temporarily unavailable. Please try again later.',
          };
        }

        if (status === 429) {
          return {
            success: false,
            mode: 'edge-function',
            message:
              'Too many requests. Please wait a moment and try again.',
          };
        }

        if (status === 404) {
          return {
            success: false,
            mode: 'edge-function',
            message:
              'Unable to reach the inquiry service right now. Please retry in a moment or message us directly on Messenger or phone.',
          };
        }

        // Do NOT fall back on arbitrary 5xx or other 4xx responses to avoid duplicate
        // rows if the DB insert succeeded before a downstream step (e.g. email) failed.
        const parsed = await readErrorBody(response);
        return {
          success: false,
          mode: 'edge-function',
          message:
            parsed?.message ||
            'We could not process your inquiry right now. Please try again shortly.',
        };
      }

      if (
        errorName === 'FunctionsFetchError' ||
        errorName === 'FunctionsRelayError'
      ) {
        return {
          success: false,
          mode: 'edge-function',
          message:
            'Unable to reach the inquiry service right now. Please retry in a moment or message us directly on Messenger or phone.',
        };
      }

      return {
        success: false,
        mode: 'edge-function',
        message:
          'We could not process your inquiry right now. Please try again shortly.',
      };
    }
  } catch {
    return {
      success: false,
      mode: 'edge-function',
      message:
        'Unable to reach the inquiry service right now. Please retry in a moment or message us directly on Messenger or phone.',
    };
  }

  return {
    success: false,
    mode: 'edge-function',
    message: 'We could not process your inquiry right now. Please try again shortly.',
  };
}
