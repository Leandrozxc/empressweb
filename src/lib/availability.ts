import type {
  CalendarBusyBlock,
  CalendarDaySummary,
  DayAvailabilityStatus,
} from '@/types';

export const AVAILABILITY_TIMEZONE = 'Asia/Manila';
export const STANDARD_SESSION_MINUTES = 300; // 5 hours
export const BUFFER_MINUTES = 90; // 1.5 hours before + 1.5 hours after
export const MAX_EVENTS_PER_DAY = 2;

export const TIME_SLOT_OPTIONS: readonly string[] = (() => {
  const slots: string[] = [];
  for (let mins = 6 * 60; mins <= 20 * 60; mins += 30) {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    slots.push(`${h}:${m}`);
  }
  return slots;
})();

export const QUICK_HOUR_SLOTS: readonly string[] = (() => {
  const slots: string[] = [];
  for (let hour = 7; hour <= 20; hour += 1) {
    slots.push(`${String(hour).padStart(2, '0')}:00`);
  }
  return slots;
})();

function parseIsoParts(isoDate: string): [number, number, number] {
  const [y, m, d] = isoDate.split('-').map(Number);
  return [y, m, d];
}

function toIsoDate(year: number, monthOneBased: number, day: number): string {
  const dt = new Date(Date.UTC(year, monthOneBased - 1, day));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate(),
  ).padStart(2, '0')}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = parseIsoParts(isoDate);
  return toIsoDate(y, m, d + days);
}

export function getMonthStartIso(year: number, monthOneBased: number): string {
  return toIsoDate(year, monthOneBased, 1);
}

export function getMonthEndIso(year: number, monthOneBased: number): string {
  const dt = new Date(Date.UTC(year, monthOneBased, 0));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate(),
  ).padStart(2, '0')}`;
}

export function shiftMonth(
  year: number,
  monthOneBased: number,
  delta: number,
): { year: number; month: number } {
  const total = year * 12 + (monthOneBased - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export interface CalendarGridCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

/** Returns 35 or 42 Sunday-start cells covering the given month cleanly. */
export function getMonthGridDays(
  year: number,
  monthOneBased: number,
): CalendarGridCell[] {
  const firstDow = new Date(Date.UTC(year, monthOneBased - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthOneBased, 0)).getUTCDate();
  const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;
  const gridStartIso = addDaysIso(getMonthStartIso(year, monthOneBased), -firstDow);

  const cells: CalendarGridCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const isoDate = addDaysIso(gridStartIso, i);
    const [cy, cm, cd] = parseIsoParts(isoDate);
    cells.push({
      isoDate,
      dayNumber: cd,
      inCurrentMonth: cy === year && cm === monthOneBased,
    });
  }
  return cells;
}

export function formatMonthYear(year: number, monthOneBased: number): string {
  const dt = new Date(Date.UTC(year, monthOneBased - 1, 15));
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function formatLongDateManila(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = parseIsoParts(isoDate);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function timeToMinutes(hhmm: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return NaN;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime12h(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatSessionRange(
  startHhmm: string,
  durationMinutes = STANDARD_SESSION_MINUTES,
): string {
  const startMin = timeToMinutes(startHhmm);
  if (Number.isNaN(startMin)) return startHhmm;
  const endMin = startMin + durationMinutes;
  const nextDay = endMin > 1440 ? ' (+1 day)' : '';
  return `${minutesToTime12h(startMin)} – ${minutesToTime12h(endMin)}${nextDay}`;
}

export interface MergedWindow {
  startMin: number;
  endMin: number;
}

/** Merges overlapping/adjacent buffered unavailable blocks for clean display. */
export function mergeBusyWindows(busyBlocks: CalendarBusyBlock[]): MergedWindow[] {
  if (busyBlocks.length === 0) return [];
  const sorted = [...busyBlocks]
    .map((b) => ({
      startMin: Math.max(0, b.blockedStartMin),
      endMin: Math.min(1440, b.blockedEndMin),
    }))
    .filter((b) => b.endMin > b.startMin)
    .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);

  if (sorted.length === 0) return [];

  const merged: MergedWindow[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i += 1) {
    const curr = sorted[i];
    const prev = merged[merged.length - 1];
    if (curr.startMin <= prev.endMin) {
      prev.endMin = Math.max(prev.endMin, curr.endMin);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export function formatBusyWindowLabel(window: MergedWindow): string {
  const endLabel =
    window.endMin >= 1440 ? '12:00 AM (+1 day)' : minutesToTime12h(window.endMin);
  return `${minutesToTime12h(window.startMin)} – ${endLabel}`;
}

export function getDayAvailabilityState(
  isoDate: string,
  todayManilaIso: string,
  summary?: CalendarDaySummary,
): DayAvailabilityStatus {
  if (isoDate < todayManilaIso) return 'past';
  if (!summary) return 'open';
  return summary.status;
}

export function isStartTimeConflicting(
  startHhmm: string,
  summary?: CalendarDaySummary,
  durationMinutes = STANDARD_SESSION_MINUTES,
): boolean {
  if (!summary) return false;
  if (summary.allDay || summary.status === 'booked') return true;
  const startMin = timeToMinutes(startHhmm);
  if (Number.isNaN(startMin)) return false;
  const endMin = startMin + durationMinutes;
  return summary.busyBlocks.some(
    (block) => startMin < block.blockedEndMin && endMin > block.blockedStartMin,
  );
}
