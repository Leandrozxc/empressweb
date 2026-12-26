import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const VALID_EVENT_TYPES = new Set([
  'Birthdays',
  'University Events',
  'Corporate Events',
  'Weddings & Celebrations',
  'Private Events',
  'Other',
]);

interface BookingInquiryInput {
  clientName: string;
  contactInfo: string;
  eventName: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  expectedGuests: number;
  preferredService: string;
  additionalRequirements?: string;
}

type FieldErrors = Partial<Record<keyof BookingInquiryInput, string>>;

function getCorsHeaders(req: Request): HeadersInit {
  const configuredOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim();
  const requestOrigin = req.headers.get('origin') ?? '';
  let allowOrigin = '*';

  if (configuredOrigin && configuredOrigin !== '*') {
    const allowedList = configuredOrigin
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
    allowOrigin = allowedList.includes(requestOrigin)
      ? requestOrigin
      : allowedList[0] ?? '*';
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: HeadersInit
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Connection': 'keep-alive',
    },
  });
}

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(parsed.getTime())) return false;
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function getTodayManilaIsoDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function generateReferenceCode(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const randBytes = new Uint8Array(3);
  crypto.getRandomValues(randBytes);
  const suffix = Array.from(randBytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `EMP-${yy}${mm}${dd}-${suffix}`;
}

function validateInput(raw: unknown): {
  data?: BookingInquiryInput;
  fieldErrors: FieldErrors;
} {
  const fieldErrors: FieldErrors = {};

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      fieldErrors: { clientName: 'Invalid inquiry payload.' },
    };
  }

  const record = raw as Record<string, unknown>;
  const readStr = (key: string): string =>
    typeof record[key] === 'string' ? record[key].trim() : '';

  const clientName = readStr('clientName');
  const contactInfo = readStr('contactInfo');
  const eventName = readStr('eventName');
  const eventType = readStr('eventType');
  const eventDate = readStr('eventDate');
  const eventLocation = readStr('eventLocation');
  const preferredService = readStr('preferredService');
  const additionalRequirementsRaw = readStr('additionalRequirements');
  const rawGuests = record.expectedGuests;
  const expectedGuests =
    typeof rawGuests === 'number'
      ? rawGuests
      : typeof rawGuests === 'string' && rawGuests.trim() !== ''
        ? Number(rawGuests)
        : NaN;

  if (clientName.length < 2 || clientName.length > 120) {
    fieldErrors.clientName = 'Please enter your name (2–120 characters).';
  }
  if (contactInfo.length < 3 || contactInfo.length > 200) {
    fieldErrors.contactInfo = 'Please provide a valid email, phone number, or social handle.';
  }
  if (eventName.length < 2 || eventName.length > 160) {
    fieldErrors.eventName = 'Please enter the event name (2–160 characters).';
  }
  if (!VALID_EVENT_TYPES.has(eventType)) {
    fieldErrors.eventType = 'Please select a valid event type.';
  }
  if (!isValidIsoDate(eventDate)) {
    fieldErrors.eventDate = 'Please provide a valid calendar event date (YYYY-MM-DD).';
  } else if (eventDate < getTodayManilaIsoDate()) {
    fieldErrors.eventDate = 'Event date cannot be in the past.';
  }
  if (eventLocation.length < 2 || eventLocation.length > 240) {
    fieldErrors.eventLocation = 'Please enter the event venue or location (2–240 characters).';
  }
  if (
    !Number.isInteger(expectedGuests) ||
    expectedGuests < 1 ||
    expectedGuests > 5000
  ) {
    fieldErrors.expectedGuests = 'Expected guests must be a whole number between 1 and 5,000.';
  }
  if (preferredService.length < 2 || preferredService.length > 160) {
    fieldErrors.preferredService = 'Please select or describe your preferred service.';
  }
  if (additionalRequirementsRaw.length > 2000) {
    fieldErrors.additionalRequirements = 'Additional requirements must be 2,000 characters or fewer.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    data: {
      clientName,
      contactInfo,
      eventName,
      eventType,
      eventDate,
      eventLocation,
      expectedGuests,
      preferredService,
      additionalRequirements: additionalRequirementsRaw || undefined,
    },
    fieldErrors,
  };
}

function getPrivilegedSupabaseKey(): string | undefined {
  const secretKeysJson = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (secretKeysJson) {
    try {
      const parsed = JSON.parse(secretKeysJson) as Record<string, string>;
      if (parsed.default) return parsed.default;
    } catch {
      // Fall back to legacy env var below without logging secrets
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
}

async function sendAdminNotificationEmail(
  inquiry: BookingInquiryInput,
  referenceCode: string
): Promise<boolean> {
  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  const notificationEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL')?.trim();

  if (!resendApiKey || !notificationEmail) {
    return false;
  }

  const fromAddress =
    Deno.env.get('RESEND_FROM_EMAIL')?.trim() ||
    'EMPress and Co. Inquiries <onboarding@resend.dev>';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0B192C; max-width: 600px; margin: 0 auto;">
      <h2 style="margin-bottom: 4px;">New Booking Inquiry — ${escapeHtml(referenceCode)}</h2>
      <p style="color: #5a6577; margin-top: 0;">Submitted via EMPress and Co. website</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <tr><td style="padding: 8px 0; font-weight: 600;">Client</td><td style="padding: 8px 0;">${escapeHtml(inquiry.clientName)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Contact</td><td style="padding: 8px 0;">${escapeHtml(inquiry.contactInfo)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Event</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventName)} (${escapeHtml(inquiry.eventType)})</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Date</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventDate)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Location</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventLocation)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Expected Guests</td><td style="padding: 8px 0;">${inquiry.expectedGuests}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Preferred Service</td><td style="padding: 8px 0;">${escapeHtml(inquiry.preferredService)}</td></tr>
        ${
          inquiry.additionalRequirements
            ? `<tr><td style="padding: 8px 0; font-weight: 600; vertical-align: top;">Notes</td><td style="padding: 8px 0;">${escapeHtml(inquiry.additionalRequirements)}</td></tr>`
            : ''
        }
      </table>
    </div>
  `.trim();

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [notificationEmail],
        subject: `[EMPress Inquiry ${referenceCode}] ${inquiry.eventName} — ${inquiry.eventDate}`,
        html,
      }),
    });

    if (!response.ok) {
      console.error('Admin notification email failed with status:', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Admin notification email request error:', error instanceof Error ? error.name : 'unknown');
    return false;
  }
}

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      {
        success: false,
        message: 'Method not allowed. Use POST to submit a booking inquiry.',
        mode: 'edge-function',
      },
      405,
      corsHeaders
    );
  }

  // P1-02 (custom-domain launch readiness): Enforce edge/IP rate limiting here
  // (e.g., Upstash Redis / Cloudflare WAF / Supabase DB bucket keyed by client IP
  // from x-forwarded-for or cf-connecting-ip) before high-traffic public launch.
  // Keep request body size guard active to reduce abuse surface in v1.
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > 32768) {
      return jsonResponse(
        {
          success: false,
          message: 'Request payload is too large.',
          mode: 'edge-function',
        },
        413,
        corsHeaders
      );
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid JSON request body.',
        mode: 'edge-function',
      },
      400,
      corsHeaders
    );
  }

  const { data, fieldErrors } = validateInput(body);
  if (!data) {
    return jsonResponse(
      {
        success: false,
        message: 'Please review the highlighted fields and try again.',
        fieldErrors,
        mode: 'edge-function',
      },
      400,
      corsHeaders
    );
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const privilegedKey = getPrivilegedSupabaseKey();

  if (!supabaseUrl || !privilegedKey) {
    console.error('Missing Supabase server configuration for submit-booking-inquiry');
    return jsonResponse(
      {
        success: false,
        message: 'Inquiry service is temporarily unavailable. Please try again shortly.',
        mode: 'edge-function',
      },
      500,
      corsHeaders
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, privilegedKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const referenceCode = generateReferenceCode();

  const { error: insertError } = await supabaseAdmin.from('booking_inquiries').insert({
    reference_code: referenceCode,
    client_name: data.clientName,
    contact_info: data.contactInfo,
    event_name: data.eventName,
    event_type: data.eventType,
    event_date: data.eventDate,
    event_location: data.eventLocation,
    expected_guests: data.expectedGuests,
    preferred_service: data.preferredService,
    additional_requirements: data.additionalRequirements ?? null,
    status: 'new',
    admin_notes: null,
  });

  if (insertError) {
    console.error('Failed to insert booking inquiry:', insertError.code ?? 'unknown');
    return jsonResponse(
      {
        success: false,
        message: 'We could not save your inquiry right now. Please try again shortly.',
        mode: 'edge-function',
      },
      500,
      corsHeaders
    );
  }

  // Optional admin notification — never fails the inquiry save if unset or failing.
  await sendAdminNotificationEmail(data, referenceCode);

  return jsonResponse(
    {
      success: true,
      referenceId: referenceCode,
      message:
        'Thank you for inquiring with EMPress and Co. Your request has been received and our team will reach out shortly.',
      mode: 'edge-function',
    },
    201,
    corsHeaders
  );
});
