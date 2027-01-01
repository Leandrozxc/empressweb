import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import {
  BUFFER_MINUTES,
  MAX_EVENTS_PER_DAY,
  STANDARD_SESSION_MINUTES,
  parseIcalAvailability,
} from './ical.ts';

const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes fresh
const STALE_CACHE_MAX_MS = 30 * 60 * 1000; // 30 minutes stale fallback
const FETCH_TIMEOUT_MS = 6000;
const MAX_ICS_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_RANGE_DAYS = 180;
const MAX_LOOKAHEAD_DAYS = 400;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const MAX_RATE_LIMIT_KEYS = 1000;

interface CachedFeed {
  url: string;
  icsText: string;
  fetchedAtMs: number;
}

let cachedFeed: CachedFeed | null = null;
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

function resolveCors(req: Request): { headers: HeadersInit; originDenied: boolean } {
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
        allowOrigin = allowedList[0];
      }
    }
  }

  return {
    headers: {
      'Access-Control-Allow-Origin': allowOrigin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Vary': 'Origin',
    },
    originDenied,
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: HeadersInit,
  cacheControl = 'no-store',
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      'Cache-Control': cacheControl,
      'Connection': 'keep-alive',
    },
  });
}

function getTodayManilaIsoDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate(),
  ).padStart(2, '0')}`;
}

function diffDaysIso(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  return Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / (24 * 60 * 60 * 1000),
  );
}

async function fetchIcsFeed(
  icalUrl: string,
): Promise<{ icsText: string; fetchedAtMs: number; stale: boolean }> {
  const now = Date.now();
  if (
    cachedFeed &&
    cachedFeed.url === icalUrl &&
    now - cachedFeed.fetchedAtMs < CACHE_TTL_MS
  ) {
    return {
      icsText: cachedFeed.icsText,
      fetchedAtMs: cachedFeed.fetchedAtMs,
      stale: false,
    };
  }

  try {
    const response = await fetch(icalUrl, {
      method: 'GET',
      headers: { Accept: 'text/calendar, text/plain;q=0.9' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Upstream calendar returned status ${response.status}`);
    }

    const contentLength = Number(response.headers.get('content-length') ?? '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_ICS_BYTES) {
      throw new Error('Upstream calendar payload exceeds limit');
    }

    const icsText = await response.text();
    if (new TextEncoder().encode(icsText).byteLength > MAX_ICS_BYTES) {
      throw new Error('Upstream calendar body exceeds limit');
    }

    if (!icsText.includes('BEGIN:VCALENDAR')) {
      throw new Error('Upstream response is not a valid iCal feed');
    }

    cachedFeed = { url: icalUrl, icsText, fetchedAtMs: now };
    return { icsText, fetchedAtMs: now, stale: false };
  } catch (err) {
    console.error(
      'Calendar iCal fetch error:',
      err instanceof Error ? err.message : 'unknown',
    );
    if (
      cachedFeed &&
      cachedFeed.url === icalUrl &&
      now - cachedFeed.fetchedAtMs < STALE_CACHE_MAX_MS
    ) {
      return {
        icsText: cachedFeed.icsText,
        fetchedAtMs: cachedFeed.fetchedAtMs,
        stale: true,
      };
    }
    throw err;
  }
}

Deno.serve(async (req: Request) => {
  const { headers: corsHeaders, originDenied } = resolveCors(req);

  if (originDenied) {
    return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
  }

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return jsonResponse(
      { error: 'Method not allowed. Use GET or POST.' },
      405,
      corsHeaders,
    );
  }

  const rateLimit = checkRateLimit(getClientIp(req));
  if (!rateLimit.allowed) {
    return new Response(
      JSON.stringify({ error: 'Too many requests. Please wait a moment and try again.' }),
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

  const todayManila = getTodayManilaIsoDate();
  const maxAllowedTo = addDaysIso(todayManila, MAX_LOOKAHEAD_DAYS);

  let rawFrom = '';
  let rawTo = '';

  if (req.method === 'GET') {
    const url = new URL(req.url);
    rawFrom = (url.searchParams.get('from') ?? '').trim();
    rawTo = (url.searchParams.get('to') ?? '').trim();
  } else {
    try {
      const text = await req.text();
      if (text.trim()) {
        const parsed = JSON.parse(text) as Record<string, unknown>;
        if (typeof parsed.from === 'string') rawFrom = parsed.from.trim();
        if (typeof parsed.to === 'string') rawTo = parsed.to.trim();
      }
    } catch {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400, corsHeaders);
    }
  }

  const from = rawFrom || todayManila;
  const to = rawTo || addDaysIso(from, 90);

  if (!isValidIsoDate(from) || !isValidIsoDate(to)) {
    return jsonResponse(
      { error: 'Query dates must be valid YYYY-MM-DD calendar dates.' },
      400,
      corsHeaders,
    );
  }

  if (to < from) {
    return jsonResponse(
      { error: 'End date must be on or after start date.' },
      400,
      corsHeaders,
    );
  }

  if (diffDaysIso(from, to) > MAX_RANGE_DAYS) {
    return jsonResponse(
      { error: `Requested date range cannot exceed ${MAX_RANGE_DAYS} days.` },
      400,
      corsHeaders,
    );
  }

  const clampedFrom = from < todayManila ? todayManila : from;
  const clampedTo = to > maxAllowedTo ? maxAllowedTo : to;

  const baseMeta = {
    timezone: 'Asia/Manila',
    sessionHours: STANDARD_SESSION_MINUTES / 60,
    bufferMinutes: BUFFER_MINUTES,
    maxEventsPerDay: MAX_EVENTS_PER_DAY,
    from: clampedFrom,
    to: clampedTo,
  };

  const icalUrl = Deno.env.get('GOOGLE_CALENDAR_ICAL_URL')?.trim() ?? '';
  if (!icalUrl) {
    return jsonResponse(
      {
        configured: false,
        ...baseMeta,
        days: {},
        fetchedAt: new Date().toISOString(),
      },
      200,
      corsHeaders,
      'public, max-age=60',
    );
  }

  if (!icalUrl.startsWith('https://')) {
    console.error('GOOGLE_CALENDAR_ICAL_URL must use https://');
    return jsonResponse(
      { error: 'Calendar availability feed is misconfigured.' },
      502,
      corsHeaders,
    );
  }

  try {
    const feed = await fetchIcsFeed(icalUrl);
    const days =
      clampedTo >= clampedFrom
        ? parseIcalAvailability(feed.icsText, clampedFrom, clampedTo)
        : {};

    return jsonResponse(
      {
        configured: true,
        ...(feed.stale ? { stale: true } : {}),
        ...baseMeta,
        days,
        fetchedAt: new Date(feed.fetchedAtMs).toISOString(),
      },
      200,
      corsHeaders,
      'public, max-age=120, stale-while-revalidate=180',
    );
  } catch {
    return jsonResponse(
      { error: 'Unable to sync studio calendar right now. Please try again shortly.' },
      502,
      corsHeaders,
    );
  }
});
