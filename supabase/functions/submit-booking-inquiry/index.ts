import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

const MAX_BODY_BYTES = 32768;
const REFERENCE_CODE_REGEX = /^EMP-\d{6}-[A-F0-9]{6}$/;
const START_TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STANDARD_SESSION_HOURS = 5;
const MAX_SESSION_HOURS = 12;
const RESEND_TIMEOUT_MS = 5000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_RATE_LIMIT_KEYS = 1000;

const rateLimitBuckets = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;
  return 'unknown';
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds: number } {
  if (clientIp === 'unknown') {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  if (rateLimitBuckets.size >= MAX_RATE_LIMIT_KEYS) {
    for (const [key, timestamps] of rateLimitBuckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateLimitBuckets.delete(key);
      } else {
        rateLimitBuckets.set(key, fresh);
      }
    }
  }

  const existing = (rateLimitBuckets.get(clientIp) ?? []).filter((ts) => ts > cutoff);
  if (existing.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitBuckets.set(clientIp, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  rateLimitBuckets.set(clientIp, existing);
  return { allowed: true, retryAfterSeconds: 0 };
}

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
  eventStartTime?: string;
  sessionHours?: number;
  eventLocation: string;
  expectedGuests: number;
  preferredService: string;
  additionalRequirements?: string;
  referenceCode?: string;
}

type FieldErrors = Partial<Record<keyof BookingInquiryInput, string>>;

interface CorsResolution {
  headers: HeadersInit;
  originDenied: boolean;
}

function resolveCors(req: Request): CorsResolution {
  const configuredOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim();
  const requestOrigin = req.headers.get('origin')?.trim() ?? '';
  let allowOrigin = '*';
  let originDenied = false;

  if (configuredOrigin && configuredOrigin !== '*') {
    const allowedList = configuredOrigin
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (allowedList.length > 0) {
      if (requestOrigin) {
        if (allowedList.includes(requestOrigin)) {
          allowOrigin = requestOrigin;
        } else {
          allowOrigin = 'null';
          originDenied = true;
        }
      } else {
        // Non-browser / server-to-server call with no Origin header.
        allowOrigin = allowedList[0];
      }
    }
  }

  return {
    headers: {
      'Access-Control-Allow-Origin': allowOrigin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin',
    },
    originDenied,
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
  const [yyyy, mm, dd] = getTodayManilaIsoDate().split('-');
  const yy = yyyy.slice(-2);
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
  const rawStartTime = readStr('eventStartTime');
  const rawSessionHours = record.sessionHours;
  const eventLocation = readStr('eventLocation');
  const preferredService = readStr('preferredService');
  const additionalRequirementsRaw = readStr('additionalRequirements');
  let eventStartTime: string | undefined;
  if (rawStartTime) {
    if (START_TIME_REGEX.test(rawStartTime)) {
      eventStartTime = rawStartTime;
    } else {
      fieldErrors.eventStartTime = 'Please select a valid preferred start time (HH:MM).';
    }
  }
  let sessionHours: number | undefined;
  if (rawSessionHours !== undefined && rawSessionHours !== null && rawSessionHours !== '') {
    const parsedHours =
      typeof rawSessionHours === 'number'
        ? rawSessionHours
        : Number(String(rawSessionHours).trim());
    if (
      Number.isInteger(parsedHours) &&
      parsedHours >= STANDARD_SESSION_HOURS &&
      parsedHours <= MAX_SESSION_HOURS
    ) {
      sessionHours = parsedHours;
    } else {
      fieldErrors.sessionHours = `Session duration must be a whole number between ${STANDARD_SESSION_HOURS} and ${MAX_SESSION_HOURS} hours.`;
    }
  }
  const rawReferenceCode = record.referenceCode;
  let referenceCode: string | undefined;

  if (
    rawReferenceCode !== undefined &&
    rawReferenceCode !== null &&
    rawReferenceCode !== ''
  ) {
    if (
      typeof rawReferenceCode === 'string' &&
      REFERENCE_CODE_REGEX.test(rawReferenceCode.trim())
    ) {
      referenceCode = rawReferenceCode.trim();
    } else {
      fieldErrors.referenceCode = 'Invalid reference code format.';
    }
  }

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
      ...(eventStartTime ? { eventStartTime } : {}),
      ...(sessionHours ? { sessionHours } : {}),
      eventLocation,
      expectedGuests,
      preferredService,
      additionalRequirements: additionalRequirementsRaw || undefined,
      referenceCode,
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

async function insertBookingInquiry(
  supabaseAdmin: SupabaseClient,
  data: BookingInquiryInput,
  referenceCode: string
) {
  return supabaseAdmin.from('booking_inquiries').insert({
    reference_code: referenceCode,
    client_name: data.clientName,
    contact_info: data.contactInfo,
    event_name: data.eventName,
    event_type: data.eventType,
    event_date: data.eventDate,
    event_start_time: data.eventStartTime ?? null,
    session_hours: data.sessionHours ?? null,
    event_location: data.eventLocation,
    expected_guests: data.expectedGuests,
    preferred_service: data.preferredService,
    additional_requirements: data.additionalRequirements ?? null,
    status: 'new',
    admin_notes: null,
  });
}

function addCalendarDaysCompact(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(
    dt.getUTCDate(),
  ).padStart(2, '0')}`;
}

function formatMinutesTo12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function formatPreferredTimeRange(startTime: string, durationHours = STANDARD_SESSION_HOURS): string {
  const [hh, mm] = startTime.split(':').map(Number);
  const startMin = hh * 60 + mm;
  const endMin = startMin + durationHours * 60;
  const nextDaySuffix = endMin > 1440 ? ' (+1 day)' : '';
  return `${formatMinutesTo12h(startMin)} – ${formatMinutesTo12h(endMin)}${nextDaySuffix} PHT (${durationHours}-hr session)`;
}

function extractValidEmail(contactInfo: string): string | null {
  const trimmed = contactInfo.trim();
  return EMAIL_REGEX.test(trimmed) ? trimmed : null;
}

function buildGoogleCalendarTemplateUrl(
  inquiry: BookingInquiryInput,
  referenceCode: string,
): string {
  const durationHours = inquiry.sessionHours ?? STANDARD_SESSION_HOURS;
  const params = new URLSearchParams();
  params.set('action', 'TEMPLATE');
  params.set('text', `[Empress] ${inquiry.eventName} (${inquiry.clientName})`);
  params.set('location', inquiry.eventLocation);
  params.set('ctz', 'Asia/Manila');

  if (inquiry.eventStartTime) {
    const [hh, mm] = inquiry.eventStartTime.split(':').map(Number);
    const startCompactDate = inquiry.eventDate.replaceAll('-', '');
    const startStr = `${startCompactDate}T${String(hh).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
    const endTotalMinutes = hh * 60 + mm + durationHours * 60;
    const dayOverflow = Math.floor(endTotalMinutes / 1440);
    const endMinOfDay = endTotalMinutes % 1440;
    const endCompactDate = addCalendarDaysCompact(inquiry.eventDate, dayOverflow);
    const endStr = `${endCompactDate}T${String(Math.floor(endMinOfDay / 60)).padStart(2, '0')}${String(
      endMinOfDay % 60,
    ).padStart(2, '0')}00`;
    params.set('dates', `${startStr}/${endStr}`);
  } else {
    params.set(
      'dates',
      `${inquiry.eventDate.replaceAll('-', '')}/${addCalendarDaysCompact(inquiry.eventDate, 1)}`,
    );
  }

  const detailsLines = [
    `Reference: ${referenceCode}`,
    `Client: ${inquiry.clientName}`,
    `Contact: ${inquiry.contactInfo}`,
    `Event Type: ${inquiry.eventType}`,
    `Session Duration: ${durationHours} hours`,
    `Expected Guests: ${inquiry.expectedGuests}`,
    `Print Format: ${inquiry.preferredService}`,
  ];
  if (inquiry.eventStartTime) {
    detailsLines.push(`Preferred Time: ${formatPreferredTimeRange(inquiry.eventStartTime, durationHours)}`);
  }
  if (inquiry.additionalRequirements) {
    detailsLines.push('', `Notes: ${inquiry.additionalRequirements}`);
  }
  params.set('details', detailsLines.join('\n'));

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

async function sendAdminNotificationEmail(
  inquiry: BookingInquiryInput,
  referenceCode: string,
  customerEmail: string | null
): Promise<boolean> {
  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  const notificationEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL')?.trim();

  if (!resendApiKey || !notificationEmail) {
    const missing: string[] = [];
    if (!resendApiKey) missing.push('RESEND_API_KEY');
    if (!notificationEmail) missing.push('ADMIN_NOTIFICATION_EMAIL');
    console.warn(
      `Admin notification email skipped: missing secret(s) (${missing.join(', ')})`
    );
    return false;
  }

  const fromAddress =
    Deno.env.get('RESEND_FROM_EMAIL')?.trim() ||
    'Empress and Co. Inquiries <onboarding@resend.dev>';

  const durationHours = inquiry.sessionHours ?? STANDARD_SESSION_HOURS;
  const calendarUrl = buildGoogleCalendarTemplateUrl(inquiry, referenceCode);
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0B192C; max-width: 600px; margin: 0 auto;">
      <h2 style="margin-bottom: 4px;">New Booking Inquiry — ${escapeHtml(referenceCode)}</h2>
      <p style="color: #5a6577; margin-top: 0;">Submitted via Empress and Co. website</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
        <tr><td style="padding: 8px 0; font-weight: 600;">Client</td><td style="padding: 8px 0;">${escapeHtml(inquiry.clientName)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Contact</td><td style="padding: 8px 0;">${escapeHtml(inquiry.contactInfo)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Event</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventName)} (${escapeHtml(inquiry.eventType)})</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Date</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventDate)}</td></tr>
        ${
          inquiry.eventStartTime
            ? `<tr><td style="padding: 8px 0; font-weight: 600;">Preferred Time</td><td style="padding: 8px 0;">${escapeHtml(formatPreferredTimeRange(inquiry.eventStartTime, durationHours))}</td></tr>`
            : ''
        }
        ${
          durationHours > STANDARD_SESSION_HOURS
            ? `<tr><td style="padding: 8px 0; font-weight: 600;">Session Duration</td><td style="padding: 8px 0;">${durationHours} hours (extended)</td></tr>`
            : ''
        }
        <tr><td style="padding: 8px 0; font-weight: 600;">Location</td><td style="padding: 8px 0;">${escapeHtml(inquiry.eventLocation)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Expected Guests</td><td style="padding: 8px 0;">${inquiry.expectedGuests}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: 600;">Preferred Service</td><td style="padding: 8px 0;">${escapeHtml(inquiry.preferredService)}</td></tr>
        ${
          inquiry.additionalRequirements
            ? `<tr><td style="padding: 8px 0; font-weight: 600; vertical-align: top;">Notes</td><td style="padding: 8px 0;">${escapeHtml(inquiry.additionalRequirements)}</td></tr>`
            : ''
        }
      </table>
      <p style="margin-top: 24px;">
        <a href="${escapeHtml(calendarUrl)}" style="display: inline-block; background-color: #031D3E; color: #F8FCF7; text-decoration: none; font-weight: 600; font-size: 13px; padding: 12px 18px; border-radius: 2px;">
          Add Confirmed Event to Google Calendar
        </a>
      </p>
      <p style="color: #5a6577; font-size: 12px; margin-top: 8px;">
        Only add to your "Empress Bookings" calendar once confirmed with the client — this automatically updates the live availability calendar on /book.
      </p>
    </div>
  `.trim();

  try {
    const emailPayload: Record<string, unknown> = {
      from: fromAddress,
      to: [notificationEmail],
      subject: `[Empress Inquiry ${referenceCode}] ${inquiry.eventName} — ${inquiry.eventDate}`,
      html,
    };
    if (customerEmail) {
      emailPayload.reply_to = customerEmail;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error('Admin notification email failed with status:', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      'Admin notification email request error:',
      error instanceof Error ? error.name : 'unknown'
    );
    return false;
  }
}

async function sendCustomerReceiptEmail(
  inquiry: BookingInquiryInput,
  referenceCode: string,
  customerEmail: string
): Promise<boolean> {
  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim();
  if (!resendApiKey) return false;

  const fromAddress =
    Deno.env.get('RESEND_FROM_EMAIL')?.trim() ||
    'Empress and Co. Inquiries <onboarding@resend.dev>';
  const durationHours = inquiry.sessionHours ?? STANDARD_SESSION_HOURS;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #031D3E; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8e0;">
      <div style="background-color: #031D3E; padding: 24px 28px; color: #F8FCF7;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #D8AB31;">Empress and Co. &middot; Cebu</p>
        <h2 style="margin: 8px 0 0; font-family: Georgia, serif; font-weight: 400; font-size: 24px;">We received your inquiry.</h2>
      </div>
      <div style="padding: 24px 28px; background-color: #F8FCF7;">
        <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.6;">Hi ${escapeHtml(inquiry.clientName)},</p>
        <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #3f4e62;">
          Thank you for reaching out to Empress Photobooth. Keep your reference code below for faster follow-up:
        </p>
        <div style="display: inline-block; border: 1px solid rgba(3,29,62,0.2); background: #EEF3EC; padding: 10px 16px; margin-bottom: 18px;">
          <div style="font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: #56657a;">Reference ID</div>
          <div style="font-size: 16px; font-weight: 600; color: #031D3E; margin-top: 2px;">${escapeHtml(referenceCode)}</div>
        </div>
        <p style="margin: 0 0 18px; padding: 12px 14px; border-left: 3px solid #7C6522; background: #FFFFFF; font-size: 12px; line-height: 1.55; color: #3f4e62;">
          <strong>Not yet confirmed:</strong> Submitting an inquiry does not automatically reserve or hold your date. Our team will verify live availability and reply within 24 hours.
        </p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr><td style="padding: 6px 0; color: #56657a;">Event</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(inquiry.eventName)} (${escapeHtml(inquiry.eventType)})</td></tr>
          <tr><td style="padding: 6px 0; color: #56657a;">Date</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(inquiry.eventDate)}</td></tr>
          ${
            inquiry.eventStartTime
              ? `<tr><td style="padding: 6px 0; color: #56657a;">Preferred Time</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(formatPreferredTimeRange(inquiry.eventStartTime, durationHours))}</td></tr>`
              : ''
          }
          <tr><td style="padding: 6px 0; color: #56657a;">Duration</td><td style="padding: 6px 0; font-weight: 500;">${durationHours} hours</td></tr>
          <tr><td style="padding: 6px 0; color: #56657a;">Location</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(inquiry.eventLocation)}</td></tr>
          <tr><td style="padding: 6px 0; color: #56657a;">Expected Guests</td><td style="padding: 6px 0; font-weight: 500;">${inquiry.expectedGuests}</td></tr>
          <tr><td style="padding: 6px 0; color: #56657a;">Print Format</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(inquiry.preferredService)}</td></tr>
        </table>
        <p style="margin: 22px 0 0; font-size: 13px; color: #3f4e62;">
          Want a faster chat? Message us on <a href="https://m.me/empressnco" style="color: #031D3E; font-weight: 600;">Messenger</a> or call/text <a href="tel:+639167347200" style="color: #031D3E; font-weight: 600;">+63 916 734 7200</a> with your reference code.
        </p>
      </div>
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
        to: [customerEmail],
        subject: `Inquiry Received (${referenceCode}) — Empress and Co.`,
        html,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error('Customer receipt email failed with status:', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      'Customer receipt email request error:',
      error instanceof Error ? error.name : 'unknown'
    );
    return false;
  }
}

Deno.serve(async (req: Request) => {
  const { headers: corsHeaders, originDenied } = resolveCors(req);

  if (originDenied) {
    return jsonResponse(
      {
        success: false,
        message: 'Origin not allowed.',
        mode: 'edge-function',
      },
      403,
      corsHeaders
    );
  }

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

  // Per-isolate IP rate limiting (supplement with Cloudflare Turnstile/WAF at domain launch).
  const rateLimit = checkRateLimit(getClientIp(req));
  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Too many requests. Please wait a moment and try again.',
        mode: 'edge-function',
      }),
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Retry-After': String(rateLimit.retryAfterSeconds),
          'Connection': 'keep-alive',
        },
      },
    );
  }

  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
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

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Unable to read request body.',
        mode: 'edge-function',
      },
      400,
      corsHeaders
    );
  }

  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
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

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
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

  // Honeypot sinkhole: silently accept bot submissions without writing to DB or sending email.
  if (
    body &&
    typeof body === 'object' &&
    !Array.isArray(body) &&
    typeof (body as Record<string, unknown>).website === 'string' &&
    ((body as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return jsonResponse(
      {
        success: true,
        referenceId: generateReferenceCode(),
        message:
          'Thank you for inquiring with Empress and Co. Your request has been received and our team will reach out shortly.',
        mode: 'edge-function',
      },
      201,
      corsHeaders,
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

  let referenceCode = data.referenceCode ?? generateReferenceCode();
  let { error: insertError } = await insertBookingInquiry(
    supabaseAdmin,
    data,
    referenceCode
  );

  if (insertError?.code === '23505') {
    if (data.referenceCode) {
      const { data: existingRow } = await supabaseAdmin
        .from('booking_inquiries')
        .select('contact_info, event_date')
        .eq('reference_code', referenceCode)
        .maybeSingle();

      if (
        existingRow &&
        existingRow.contact_info === data.contactInfo &&
        existingRow.event_date === data.eventDate
      ) {
        return jsonResponse(
          {
            success: true,
            referenceId: referenceCode,
            message:
              'Thank you for inquiring with Empress and Co. Your request has been received and our team will reach out shortly.',
            mode: 'edge-function',
          },
          200,
          corsHeaders,
        );
      }
    }

    referenceCode = generateReferenceCode();
    ({ error: insertError } = await insertBookingInquiry(
      supabaseAdmin,
      data,
      referenceCode
    ));
  }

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

  // Optional admin notification + customer receipt — never fails the inquiry save.
  const customerEmail = extractValidEmail(data.contactInfo);
  await Promise.allSettled([
    sendAdminNotificationEmail(data, referenceCode, customerEmail),
    customerEmail
      ? sendCustomerReceiptEmail(data, referenceCode, customerEmail)
      : Promise.resolve(false),
  ]);

  return jsonResponse(
    {
      success: true,
      referenceId: referenceCode,
      message:
        'Thank you for inquiring with Empress and Co. Your request has been received and our team will reach out shortly.',
      mode: 'edge-function',
    },
    201,
    corsHeaders
  );
});
