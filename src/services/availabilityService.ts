import * as supabaseModule from '@/lib/supabase';
import {
  AVAILABILITY_TIMEZONE,
  BUFFER_MINUTES,
  MAX_EVENTS_PER_DAY,
  STANDARD_SESSION_MINUTES,
} from '@/lib/availability';
import type { CalendarAvailabilityResponse } from '@/types';

const CLIENT_CACHE_TTL_MS = 2 * 60 * 1000;
const CLIENT_TIMEOUT_MS = 8000;

interface CacheEntry {
  data: CalendarAvailabilityResponse;
  expiresAt: number;
}

const availabilityCache = new Map<string, CacheEntry>();

export function clearAvailabilityCache(): void {
  availabilityCache.clear();
}

export interface FetchAvailabilityOptions {
  bypassCache?: boolean;
}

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

function buildFallbackResponse(
  fromIso: string,
  toIso: string,
  overrides: Partial<CalendarAvailabilityResponse>,
): CalendarAvailabilityResponse {
  return {
    configured: false,
    timezone: AVAILABILITY_TIMEZONE,
    sessionHours: STANDARD_SESSION_MINUTES / 60,
    bufferMinutes: BUFFER_MINUTES,
    maxEventsPerDay: MAX_EVENTS_PER_DAY,
    from: fromIso,
    to: toIso,
    days: {},
    fetchedAt: new Date().toISOString(),
    ...overrides,
  };
}

export async function fetchCalendarAvailability(
  fromIso: string,
  toIso: string,
  options?: FetchAvailabilityOptions,
): Promise<CalendarAvailabilityResponse> {
  const cacheKey = `${fromIso}:${toIso}`;
  if (!options?.bypassCache) {
    const cached = availabilityCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
  }

  const client = await resolveSupabaseClient();
  if (!supabaseModule.isSupabaseConfigured || !client) {
    return buildFallbackResponse(fromIso, toIso, { configured: false });
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const invokePromise = client.functions.invoke<CalendarAvailabilityResponse>(
      'get-calendar-availability',
      { body: { from: fromIso, to: toIso } },
    );
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('timeout')), CLIENT_TIMEOUT_MS);
    });

    const { data, error } = await Promise.race([invokePromise, timeoutPromise]);

    if (error || !data || typeof data.configured !== 'boolean') {
      return buildFallbackResponse(fromIso, toIso, {
        configured: true,
        error: 'Unable to load live calendar right now. You can still select your preferred date and time below.',
      });
    }

    const normalized: CalendarAvailabilityResponse = {
      ...data,
      days: data.days ?? {},
    };

    if (!normalized.error) {
      availabilityCache.set(cacheKey, {
        data: normalized,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });
    }

    return normalized;
  } catch {
    return buildFallbackResponse(fromIso, toIso, {
      configured: true,
      error: 'Unable to load live calendar right now. You can still select your preferred date and time below.',
    });
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}
