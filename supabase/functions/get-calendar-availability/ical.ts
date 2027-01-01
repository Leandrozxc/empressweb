/**
 * Pure RFC 5545 iCal availability parser for Empress and Co.
 *
 * Zero Deno-only or Node-only APIs so this module runs identically in Supabase
 * Edge Functions and Vitest unit tests.
 *
 * PRIVACY GUARANTEE:
 * Only scheduling timestamps (DTSTART, DTEND, DURATION, RRULE, EXDATE,
 * RECURRENCE-ID, STATUS, TRANSP) are parsed. SUMMARY, DESCRIPTION, LOCATION,
 * ATTENDEE, ORGANIZER, and all other event text are strictly discarded and
 * never returned. Internal UID values are used solely in-memory to match
 * RECURRENCE-ID overrides and are never emitted.
 */

export const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const MINUTE_MS = 60 * 1000;
export const STANDARD_SESSION_MINUTES = 300; // 5 hours
export const BUFFER_MINUTES = 90; // 1.5 hours before + 1.5 hours after
export const MAX_EVENTS_PER_DAY = 2;

const CANDIDATE_START_MIN = 6 * 60; // 06:00
const CANDIDATE_END_MIN = 20 * 60; // 20:00
const CANDIDATE_STEP_MIN = 30;
const MAX_RRULE_ITERATIONS = 2000;

export interface BusyInterval {
  /** Unbuffered event start minute on this Manila day (0..1440). */
  startMin: number;
  /** Unbuffered event end minute on this Manila day (0..1440). */
  endMin: number;
  /** Buffered unavailable start minute (start - 90m, clamped 0..1440). */
  blockedStartMin: number;
  /** Buffered unavailable end minute (end + 90m, clamped 0..1440). */
  blockedEndMin: number;
}

export interface DayAvailabilitySummary {
  status: 'open' | 'limited' | 'booked';
  allDay: boolean;
  eventCount: number;
  busyBlocks: BusyInterval[];
}

interface ParsedProp {
  name: string;
  params: Record<string, string>;
  value: string;
}

interface ParsedDateTime {
  ms: number;
  isAllDay: boolean;
}

interface RawEvent {
  uid: string;
  start: ParsedDateTime;
  end: ParsedDateTime;
  isAllDay: boolean;
  rrule?: Record<string, string>;
  exdates: Set<number>;
  recurrenceIdMs?: number;
}

interface Occurrence {
  startMs: number;
  endMs: number;
  isAllDay: boolean;
}

const WEEKDAY_TO_NUM: Record<string, number> = {
  SU: 0,
  MO: 1,
  TU: 2,
  WE: 3,
  TH: 4,
  FR: 5,
  SA: 6,
};

const WINDOWS_TZ_ALIAS: Record<string, string> = {
  'singapore standard time': 'Asia/Manila',
  'china standard time': 'Asia/Manila',
  'taipei standard time': 'Asia/Manila',
  'malay peninsula standard time': 'Asia/Manila',
  'phst': 'Asia/Manila',
  'pht': 'Asia/Manila',
  'utc+8': 'Asia/Manila',
  'utc+08:00': 'Asia/Manila',
  'gmt+8': 'Asia/Manila',
  'gmt+08:00': 'Asia/Manila',
  'utc': 'UTC',
  'gmt': 'UTC',
  'etc/utc': 'UTC',
};

function isIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    !Number.isNaN(dt.getTime()) &&
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/** UTC epoch ms corresponding to 00:00:00 Asia/Manila on the given YYYY-MM-DD. */
function manilaDayStartUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - MANILA_OFFSET_MS;
}

function utcMsToManilaIsoDate(utcMs: number): string {
  const shifted = new Date(utcMs + MANILA_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function parsePropLine(line: string): ParsedProp | null {
  let inQuotes = false;
  let colonIdx = -1;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ':' && !inQuotes) {
      colonIdx = i;
      break;
    }
  }
  if (colonIdx <= 0) return null;

  const left = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1).trim();

  // Split left side by ';' respecting quotes
  const parts: string[] = [];
  let current = '';
  inQuotes = false;
  for (let i = 0; i < left.length; i += 1) {
    const ch = left[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ';' && !inQuotes) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  parts.push(current);

  const name = parts[0].trim().toUpperCase();
  const params: Record<string, string> = {};
  for (let i = 1; i < parts.length; i += 1) {
    const eqIdx = parts[i].indexOf('=');
    if (eqIdx === -1) continue;
    const key = parts[i].slice(0, eqIdx).trim().toUpperCase();
    const rawVal = parts[i].slice(eqIdx + 1).trim();
    params[key] = rawVal.replace(/^"|"$/g, '');
  }

  return { name, params, value };
}

function getTzOffsetMs(utcMs: number, timeZone: string): number | null {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = dtf.formatToParts(new Date(utcMs));
    const lookup: Record<string, number> = {};
    for (const part of parts) {
      if (part.type !== 'literal') {
        lookup[part.type] = Number(part.value);
      }
    }
    const hour = lookup.hour === 24 ? 0 : lookup.hour;
    const asUtc = Date.UTC(
      lookup.year,
      lookup.month - 1,
      lookup.day,
      hour,
      lookup.minute,
      lookup.second,
    );
    return asUtc - utcMs;
  } catch {
    return null;
  }
}

function zonedWallClockToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  rawTzid?: string,
): number {
  const naiveUtcMs = Date.UTC(year, month - 1, day, hour, minute, second);
  if (!rawTzid) {
    return naiveUtcMs - MANILA_OFFSET_MS;
  }

  const normalizedKey = rawTzid.trim().toLowerCase();
  const tz = WINDOWS_TZ_ALIAS[normalizedKey] ?? rawTzid.trim();

  if (tz === 'UTC') return naiveUtcMs;
  if (tz === 'Asia/Manila' || tz === 'Asia/Singapore') {
    return naiveUtcMs - MANILA_OFFSET_MS;
  }

  const firstOffset = getTzOffsetMs(naiveUtcMs, tz);
  if (firstOffset === null) {
    // Unknown TZID — fall back safely to Asia/Manila wall-clock time.
    return naiveUtcMs - MANILA_OFFSET_MS;
  }
  const approxUtc = naiveUtcMs - firstOffset;
  const secondOffset = getTzOffsetMs(approxUtc, tz);
  return secondOffset === null ? approxUtc : naiveUtcMs - secondOffset;
}

function parseIcalDateTime(
  value: string,
  params: Record<string, string>,
): ParsedDateTime | null {
  const trimmed = value.trim();
  const isDateOnly =
    params.VALUE?.toUpperCase() === 'DATE' || /^\d{8}$/.test(trimmed);

  if (isDateOnly) {
    const m = /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed);
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    return {
      ms: Date.UTC(y, mo - 1, d) - MANILA_OFFSET_MS,
      isAllDay: true,
    };
  }

  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/.exec(trimmed);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const hh = Number(m[4]);
  const mm = Number(m[5]);
  const ss = Number(m[6]);
  const isUtc = m[7] === 'Z';

  if (isUtc) {
    return {
      ms: Date.UTC(y, mo - 1, d, hh, mm, ss),
      isAllDay: false,
    };
  }

  return {
    ms: zonedWallClockToUtcMs(y, mo, d, hh, mm, ss, params.TZID),
    isAllDay: false,
  };
}

function parseDurationMs(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed.startsWith('-')) return null;
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(
    trimmed,
  );
  if (!m) return null;
  const weeks = Number(m[1] ?? 0);
  const days = Number(m[2] ?? 0);
  const hours = Number(m[3] ?? 0);
  const minutes = Number(m[4] ?? 0);
  const seconds = Number(m[5] ?? 0);
  const totalMs =
    (weeks * 7 + days) * DAY_MS +
    hours * 60 * MINUTE_MS +
    minutes * MINUTE_MS +
    seconds * 1000;
  return totalMs > 0 ? totalMs : null;
}

function parseRrule(value: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of value.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    out[part.slice(0, eqIdx).trim().toUpperCase()] = part
      .slice(eqIdx + 1)
      .trim()
      .toUpperCase();
  }
  return out;
}

function parseByDayToken(token: string): { ordinal: number | null; weekday: number } | null {
  const m = /^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(token.trim().toUpperCase());
  if (!m) return null;
  return {
    ordinal: m[1] ? Number(m[1]) : null,
    weekday: WEEKDAY_TO_NUM[m[2]],
  };
}

function expandMonthlyByDay(
  year: number,
  monthZeroBased: number,
  tokens: string[],
): number[] {
  const daysInMonth = new Date(Date.UTC(year, monthZeroBased + 1, 0)).getUTCDate();
  const matched = new Set<number>();

  for (const token of tokens) {
    const parsed = parseByDayToken(token);
    if (!parsed) continue;
    const allMatches: number[] = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      if (new Date(Date.UTC(year, monthZeroBased, day)).getUTCDay() === parsed.weekday) {
        allMatches.push(day);
      }
    }
    if (parsed.ordinal === null) {
      for (const day of allMatches) matched.add(day);
    } else if (parsed.ordinal > 0) {
      const target = allMatches[parsed.ordinal - 1];
      if (target !== undefined) matched.add(target);
    } else if (parsed.ordinal < 0) {
      const target = allMatches[allMatches.length + parsed.ordinal];
      if (target !== undefined) matched.add(target);
    }
  }

  return Array.from(matched).sort((a, b) => a - b);
}

function expandEventOccurrences(
  event: RawEvent,
  windowStartMs: number,
  windowEndMs: number,
  overriddenKeys: Set<string>,
): Occurrence[] {
  const durationMs = Math.max(0, event.end.ms - event.start.ms);
  const results: Occurrence[] = [];

  const pushIfRelevant = (startMs: number) => {
    if (event.exdates.has(startMs)) return;
    if (event.uid && overriddenKeys.has(`${event.uid}::${startMs}`)) return;
    const endMs = startMs + durationMs;
    if (endMs <= windowStartMs || startMs >= windowEndMs) return;
    results.push({ startMs, endMs, isAllDay: event.isAllDay });
  };

  if (!event.rrule || !event.rrule.FREQ) {
    pushIfRelevant(event.start.ms);
    return results;
  }

  const freq = event.rrule.FREQ;
  const interval = Math.max(1, Number(event.rrule.INTERVAL ?? '1') || 1);
  const count = event.rrule.COUNT ? Math.max(0, Number(event.rrule.COUNT) || 0) : null;
  let untilMs: number | null = null;
  if (event.rrule.UNTIL) {
    const parsedUntil = parseIcalDateTime(event.rrule.UNTIL, {});
    if (parsedUntil) {
      untilMs = parsedUntil.isAllDay
        ? parsedUntil.ms + DAY_MS - 1
        : parsedUntil.ms;
    }
  }

  const startManila = new Date(event.start.ms + MANILA_OFFSET_MS);
  const baseYear = startManila.getUTCFullYear();
  const baseMonth = startManila.getUTCMonth();
  const baseDay = startManila.getUTCDate();
  const baseHour = startManila.getUTCHours();
  const baseMin = startManila.getUTCMinutes();
  const baseSec = startManila.getUTCSeconds();
  const timeOfDayOffsetMs =
    (baseHour * 60 + baseMin) * MINUTE_MS + baseSec * 1000 - MANILA_OFFSET_MS;

  let generated = 0;
  let step = 0;

  const emitCandidate = (candStartMs: number): boolean => {
    if (candStartMs < event.start.ms) return true;
    if (untilMs !== null && candStartMs > untilMs) return false;
    if (candStartMs >= windowEndMs) return false;
    generated += 1;
    pushIfRelevant(candStartMs);
    if (count !== null && generated >= count) return false;
    return true;
  };

  while (step < MAX_RRULE_ITERATIONS) {
    if (freq === 'DAILY') {
      const candMs =
        Date.UTC(baseYear, baseMonth, baseDay + step * interval) + timeOfDayOffsetMs;
      if (!emitCandidate(candMs)) break;
    } else if (freq === 'WEEKLY') {
      const byDayTokens = event.rrule.BYDAY ? event.rrule.BYDAY.split(',') : null;
      if (!byDayTokens || byDayTokens.length === 0) {
        const candMs =
          Date.UTC(baseYear, baseMonth, baseDay + step * interval * 7) +
          timeOfDayOffsetMs;
        if (!emitCandidate(candMs)) break;
      } else {
        const wkst = WEEKDAY_TO_NUM[event.rrule.WKST ?? 'MO'] ?? 1;
        const startDow = new Date(Date.UTC(baseYear, baseMonth, baseDay)).getUTCDay();
        const diffFromWkst = (startDow - wkst + 7) % 7;
        const weekStartUtc = Date.UTC(
          baseYear,
          baseMonth,
          baseDay - diffFromWkst + step * interval * 7,
        );
        const targetWeekdays = byDayTokens
          .map(parseByDayToken)
          .filter((p): p is { ordinal: number | null; weekday: number } => p !== null)
          .map((p) => (p.weekday - wkst + 7) % 7)
          .sort((a, b) => a - b);

        let keepGoing = true;
        for (const offset of targetWeekdays) {
          const candMs = weekStartUtc + offset * DAY_MS + timeOfDayOffsetMs;
          if (!emitCandidate(candMs)) {
            keepGoing = false;
            break;
          }
        }
        if (!keepGoing) break;
      }
    } else if (freq === 'MONTHLY') {
      const totalMonths = baseYear * 12 + baseMonth + step * interval;
      const year = Math.floor(totalMonths / 12);
      const month = ((totalMonths % 12) + 12) % 12;
      const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

      if (event.rrule.BYDAY) {
        const days = expandMonthlyByDay(year, month, event.rrule.BYDAY.split(','));
        let keepGoing = true;
        for (const d of days) {
          const candMs = Date.UTC(year, month, d) + timeOfDayOffsetMs;
          if (!emitCandidate(candMs)) {
            keepGoing = false;
            break;
          }
        }
        if (!keepGoing) break;
      } else if (baseDay <= daysInMonth) {
        const candMs = Date.UTC(year, month, baseDay) + timeOfDayOffsetMs;
        if (!emitCandidate(candMs)) break;
      } else if (Date.UTC(year, month, 1) + timeOfDayOffsetMs >= windowEndMs) {
        break;
      }
    } else if (freq === 'YEARLY') {
      const year = baseYear + step * interval;
      const daysInMonth = new Date(Date.UTC(year, baseMonth + 1, 0)).getUTCDate();
      if (baseDay <= daysInMonth) {
        const candMs = Date.UTC(year, baseMonth, baseDay) + timeOfDayOffsetMs;
        if (!emitCandidate(candMs)) break;
      } else if (Date.UTC(year, baseMonth, 1) + timeOfDayOffsetMs >= windowEndMs) {
        break;
      }
    } else {
      pushIfRelevant(event.start.ms);
      break;
    }

    step += 1;
  }

  return results;
}

function getCandidateFreeCount(busyBlocks: BusyInterval[]): number {
  let free = 0;
  for (let s = CANDIDATE_START_MIN; s <= CANDIDATE_END_MIN; s += CANDIDATE_STEP_MIN) {
    const end = s + STANDARD_SESSION_MINUTES;
    const conflicts = busyBlocks.some(
      (b) => s < b.blockedEndMin && end > b.blockedStartMin,
    );
    if (!conflicts) free += 1;
  }
  return free;
}

const TOTAL_CANDIDATES =
  Math.floor((CANDIDATE_END_MIN - CANDIDATE_START_MIN) / CANDIDATE_STEP_MIN) + 1;

export function parseIcalAvailability(
  icsText: string,
  fromIso: string,
  toIso: string,
): Record<string, DayAvailabilitySummary> {
  if (!isIsoDate(fromIso) || !isIsoDate(toIso) || toIso < fromIso) {
    return {};
  }

  const windowStartMs = manilaDayStartUtcMs(fromIso);
  const windowEndMs = manilaDayStartUtcMs(addDaysIso(toIso, 1));
  const bufferMs = BUFFER_MINUTES * MINUTE_MS;

  // Unfold RFC 5545 folded lines
  const unfolded = icsText.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const rawEvents: RawEvent[] = [];
  const overriddenKeys = new Set<string>();

  let inEvent = false;
  let uid = '';
  let status = '';
  let transp = '';
  let start: ParsedDateTime | null = null;
  let end: ParsedDateTime | null = null;
  let durationMs: number | null = null;
  let rrule: Record<string, string> | undefined;
  let exdates = new Set<number>();
  let recurrenceIdMs: number | undefined;

  const resetEvent = () => {
    uid = '';
    status = '';
    transp = '';
    start = null;
    end = null;
    durationMs = null;
    rrule = undefined;
    exdates = new Set<number>();
    recurrenceIdMs = undefined;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      resetEvent();
      continue;
    }

    if (line === 'END:VEVENT') {
      if (inEvent && start) {
        const isCancelled = status === 'CANCELLED';
        const isTransparent = transp === 'TRANSPARENT';

        if (!isCancelled && !isTransparent) {
          let resolvedEnd = end;
          if (!resolvedEnd) {
            if (durationMs !== null) {
              resolvedEnd = {
                ms: start.ms + durationMs,
                isAllDay: start.isAllDay,
              };
            } else {
              resolvedEnd = {
                ms: start.ms + (start.isAllDay ? DAY_MS : 60 * MINUTE_MS),
                isAllDay: start.isAllDay,
              };
            }
          }

          // Ignore malformed zero/negative-length events
          if (resolvedEnd.ms > start.ms) {
            const treatAsAllDay =
              start.isAllDay || resolvedEnd.ms - start.ms >= DAY_MS;

            if (recurrenceIdMs !== undefined && uid) {
              overriddenKeys.add(`${uid}::${recurrenceIdMs}`);
            }

            rawEvents.push({
              uid,
              start,
              end: resolvedEnd,
              isAllDay: treatAsAllDay,
              rrule,
              exdates,
              recurrenceIdMs,
            });
          }
        }
      }
      inEvent = false;
      continue;
    }

    if (!inEvent) continue;

    const prop = parsePropLine(line);
    if (!prop) continue;

    // Strictly whitelist scheduling-only fields — drop all PII fields immediately.
    switch (prop.name) {
      case 'UID':
        uid = prop.value;
        break;
      case 'STATUS':
        status = prop.value.toUpperCase();
        break;
      case 'TRANSP':
        transp = prop.value.toUpperCase();
        break;
      case 'DTSTART':
        start = parseIcalDateTime(prop.value, prop.params);
        break;
      case 'DTEND':
        end = parseIcalDateTime(prop.value, prop.params);
        break;
      case 'DURATION':
        durationMs = parseDurationMs(prop.value);
        break;
      case 'RRULE':
        rrule = parseRrule(prop.value);
        break;
      case 'RECURRENCE-ID': {
        const parsed = parseIcalDateTime(prop.value, prop.params);
        if (parsed) recurrenceIdMs = parsed.ms;
        break;
      }
      case 'EXDATE': {
        for (const item of prop.value.split(',')) {
          const parsed = parseIcalDateTime(item, prop.params);
          if (parsed) exdates.add(parsed.ms);
        }
        break;
      }
      default:
        // SUMMARY, DESCRIPTION, LOCATION, ATTENDEE, ORGANIZER, etc. are ignored.
        break;
    }
  }

  const dayMap = new Map<
    string,
    { allDay: boolean; eventCount: number; busyBlocks: BusyInterval[] }
  >();

  const ensureDay = (iso: string) => {
    let entry = dayMap.get(iso);
    if (!entry) {
      entry = { allDay: false, eventCount: 0, busyBlocks: [] };
      dayMap.set(iso, entry);
    }
    return entry;
  };

  for (const event of rawEvents) {
    // Expand slightly wider to capture cross-midnight buffer spillover into [fromIso, toIso]
    const expanded = expandEventOccurrences(
      event,
      windowStartMs - bufferMs,
      windowEndMs + bufferMs,
      overriddenKeys,
    );

    for (const occ of expanded) {
      if (occ.isAllDay) {
        const firstIso = utcMsToManilaIsoDate(occ.startMs);
        const lastIso = utcMsToManilaIsoDate(occ.endMs - 1);
        let cursor = firstIso < fromIso ? fromIso : firstIso;
        const limit = lastIso > toIso ? toIso : lastIso;
        while (cursor <= limit) {
          const entry = ensureDay(cursor);
          entry.allDay = true;
          entry.eventCount += 1;
          cursor = addDaysIso(cursor, 1);
        }
        continue;
      }

      const bufferedStartMs = occ.startMs - bufferMs;
      const bufferedEndMs = occ.endMs + bufferMs;

      const firstIso = utcMsToManilaIsoDate(bufferedStartMs);
      const lastIso = utcMsToManilaIsoDate(bufferedEndMs - 1);
      let cursor = firstIso < fromIso ? fromIso : firstIso;
      const limit = lastIso > toIso ? toIso : lastIso;

      while (cursor <= limit) {
        const dayStartMs = manilaDayStartUtcMs(cursor);
        const dayEndMs = dayStartMs + DAY_MS;

        const overlapsEvent = occ.startMs < dayEndMs && occ.endMs > dayStartMs;
        const overlapsBookableEvent =
          occ.startMs < dayEndMs &&
          occ.endMs > dayStartMs + CANDIDATE_START_MIN * MINUTE_MS;
        const overlapsBuffer =
          bufferedStartMs < dayEndMs && bufferedEndMs > dayStartMs;

        if (overlapsBuffer) {
          const entry = ensureDay(cursor);
          if (overlapsEvent && (occ.startMs >= dayStartMs || overlapsBookableEvent)) {
            entry.eventCount += 1;
          }

          const blockedStartMin = Math.max(
            0,
            Math.floor((bufferedStartMs - dayStartMs) / MINUTE_MS),
          );
          const blockedEndMin = Math.min(
            1440,
            Math.ceil((bufferedEndMs - dayStartMs) / MINUTE_MS),
          );

          const startMin = overlapsEvent
            ? Math.max(0, Math.floor((occ.startMs - dayStartMs) / MINUTE_MS))
            : blockedStartMin;
          const endMin = overlapsEvent
            ? Math.min(1440, Math.ceil((occ.endMs - dayStartMs) / MINUTE_MS))
            : blockedStartMin;

          // Ignore overnight spillover buffers that finish before bookable hours (06:00)
          if (blockedEndMin > blockedStartMin && blockedEndMin > CANDIDATE_START_MIN) {
            entry.busyBlocks.push({
              startMin,
              endMin,
              blockedStartMin,
              blockedEndMin,
            });
          }
        }

        cursor = addDaysIso(cursor, 1);
      }
    }
  }

  const output: Record<string, DayAvailabilitySummary> = {};
  const sortedDates = Array.from(dayMap.keys()).sort();

  for (const iso of sortedDates) {
    const entry = dayMap.get(iso)!;
    const busyBlocks = entry.busyBlocks.sort(
      (a, b) => a.blockedStartMin - b.blockedStartMin || a.blockedEndMin - b.blockedEndMin,
    );

    const freeCount = entry.allDay ? 0 : getCandidateFreeCount(busyBlocks);
    let status: 'open' | 'limited' | 'booked';
    if (entry.allDay || entry.eventCount >= MAX_EVENTS_PER_DAY || freeCount === 0) {
      status = 'booked';
    } else if (entry.eventCount === 1 || freeCount < TOTAL_CANDIDATES) {
      status = 'limited';
    } else {
      status = 'open';
    }

    if (status !== 'open' || busyBlocks.length > 0) {
      output[iso] = {
        status,
        allDay: entry.allDay,
        eventCount: entry.eventCount,
        busyBlocks: entry.allDay ? [] : busyBlocks,
      };
    }
  }

  return output;
}
