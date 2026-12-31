import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { getTodayManilaIsoDate } from '@/hooks/useBookingForm';
import {
  QUICK_HOUR_SLOTS,
  formatBusyWindowLabel,
  formatLongDateManila,
  formatMonthYear,
  formatSessionRange,
  getDayAvailabilityState,
  getMonthEndIso,
  getMonthGridDays,
  getMonthStartIso,
  isStartTimeConflicting,
  mergeBusyWindows,
  minutesToTime12h,
  shiftMonth,
  timeToMinutes,
} from '@/lib/availability';
import { fetchCalendarAvailability } from '@/services/availabilityService';
import type { CalendarAvailabilityResponse, CalendarDaySummary } from '@/types';
import { cn } from '@/components/ui/cn';

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MAX_MONTHS_AHEAD = 12;

export interface AvailabilityCalendarProps {
  selectedDate: string;
  selectedStartTime: string;
  onSelectDate: (isoDate: string) => void;
  onSelectStartTime: (hhmm: string) => void;
  onDaysLoaded?: (days: Record<string, CalendarDaySummary>) => void;
  disabled?: boolean;
}

function getYearMonth(isoDate: string): { year: number; month: number } {
  const [y, m] = isoDate.split('-').map(Number);
  return { year: y, month: m };
}

function monthDiff(
  from: { year: number; month: number },
  to: { year: number; month: number },
): number {
  return (to.year - from.year) * 12 + (to.month - from.month);
}

export function AvailabilityCalendar({
  selectedDate,
  selectedStartTime,
  onSelectDate,
  onSelectStartTime,
  onDaysLoaded,
  disabled = false,
}: AvailabilityCalendarProps) {
  const todayManila = useMemo(() => getTodayManilaIsoDate(), []);
  const minMonth = useMemo(() => getYearMonth(todayManila), [todayManila]);

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => {
    if (selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) && selectedDate >= todayManila) {
      return getYearMonth(selectedDate);
    }
    return minMonth;
  });

  const [inspectedBookedDate, setInspectedBookedDate] = useState<string | null>(null);
  const [availability, setAvailability] = useState<CalendarAvailabilityResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Follow external changes to #eventDate input (if user types/picks a date in another month)
  useEffect(() => {
    if (!selectedDate || !/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) return;
    if (selectedDate < todayManila) return;
    const target = getYearMonth(selectedDate);
    const diffFromMin = monthDiff(minMonth, target);
    if (diffFromMin < 0 || diffFromMin > MAX_MONTHS_AHEAD) return;
    setInspectedBookedDate(null);
    setViewMonth((prev) =>
      prev.year === target.year && prev.month === target.month ? prev : target,
    );
  }, [selectedDate, todayManila, minMonth]);

  const monthStartIso = getMonthStartIso(viewMonth.year, viewMonth.month);
  const monthEndIso = getMonthEndIso(viewMonth.year, viewMonth.month);
  const fetchFromIso = monthStartIso < todayManila ? todayManila : monthStartIso;

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    fetchCalendarAvailability(fetchFromIso, monthEndIso).then((res) => {
      if (cancelled) return;
      setAvailability(res);
      setIsLoading(false);
      onDaysLoaded?.(res.days);
    });

    return () => {
      cancelled = true;
    };
  }, [fetchFromIso, monthEndIso, onDaysLoaded]);

  const gridCells = useMemo(
    () => getMonthGridDays(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month],
  );

  const canGoPrev = monthDiff(minMonth, viewMonth) > 0;
  const canGoNext = monthDiff(minMonth, viewMonth) < MAX_MONTHS_AHEAD;

  const daysMap = availability?.days ?? {};
  const activeDetailDate = inspectedBookedDate ?? (selectedDate >= todayManila ? selectedDate : '');
  const activeSummary = activeDetailDate ? daysMap[activeDetailDate] : undefined;
  const activeStatus = activeDetailDate
    ? getDayAvailabilityState(activeDetailDate, todayManila, activeSummary)
    : null;
  const activeMergedWindows = useMemo(
    () => (activeSummary ? mergeBusyWindows(activeSummary.busyBlocks) : []),
    [activeSummary],
  );

  const handleSelectDay = (isoDate: string) => {
    if (disabled) return;
    const summary = daysMap[isoDate];
    const status = getDayAvailabilityState(isoDate, todayManila, summary);
    if (status === 'past') return;

    if (status === 'booked') {
      setInspectedBookedDate(isoDate);
      return;
    }

    setInspectedBookedDate(null);
    onSelectDate(isoDate);

    if (selectedStartTime && isStartTimeConflicting(selectedStartTime, summary)) {
      onSelectStartTime('');
    }
  };

  const handlePickTime = (hhmm: string) => {
    if (disabled || !activeDetailDate || activeStatus === 'booked' || activeStatus === 'past') {
      return;
    }
    if (isStartTimeConflicting(hhmm, activeSummary)) return;
    onSelectStartTime(selectedStartTime === hhmm ? '' : hhmm);
  };

  const isLiveSynced = Boolean(availability?.configured && !availability?.error);

  return (
    <section
      aria-label="Event availability calendar"
      className="mb-6 rounded-xs border border-border-light-strong bg-ivory-alt p-5 sm:p-7"
    >
      {/* Header + Month Controls */}
      <div className="flex flex-col gap-4 border-b border-border-light pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
            Studio Calendar &middot; Philippine Time
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-normal text-ink sm:text-[1.75rem]">
            {formatMonthYear(viewMonth.year, viewMonth.month)}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <span className="inline-flex items-center gap-1.5 pr-2 font-sans text-xs text-ink-muted">
              <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" strokeWidth={1.75} aria-hidden="true" />
              Checking...
            </span>
          ) : null}

          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => {
              setInspectedBookedDate(null);
              setViewMonth((prev) => shiftMonth(prev.year, prev.month, -1));
            }}
            aria-label="Previous month"
            className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-light-strong bg-ivory text-navy transition-colors duration-200 hover:border-navy disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => {
              setInspectedBookedDate(null);
              setViewMonth((prev) => shiftMonth(prev.year, prev.month, 1));
            }}
            aria-label="Next month"
            className="empress-press inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xs border border-border-light-strong bg-ivory text-navy transition-colors duration-200 hover:border-navy disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Accessible Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-success-light"
          />
          Open (2 slots)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border-2 border-warning-light bg-ivory"
          />
          Limited (1 slot left)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-error-light/70"
          />
          Booked
        </span>
      </div>

      {/* 7-column calendar grid */}
      <div className="mt-4">
        <div
          aria-hidden="true"
          className="grid grid-cols-7 gap-1 pb-2 text-center font-sans text-xs font-medium uppercase tracking-[0.1em] text-ink-muted"
        >
          {WEEKDAY_LABELS.map((label) => (
            <div key={label}>{label}</div>
          ))}
        </div>

        <div
          role="grid"
          aria-label={`Availability for ${formatMonthYear(viewMonth.year, viewMonth.month)}`}
          className="grid grid-cols-7 gap-1"
        >
          {gridCells.map((cell) => {
            if (!cell.inCurrentMonth) {
              return <div key={cell.isoDate} aria-hidden="true" className="min-h-11 sm:min-h-13" />;
            }

            const summary = daysMap[cell.isoDate];
            const status = getDayAvailabilityState(cell.isoDate, todayManila, summary);
            const isSelected = selectedDate === cell.isoDate && status !== 'booked';
            const isInspectedBooked = inspectedBookedDate === cell.isoDate && status === 'booked';
            const isToday = cell.isoDate === todayManila;

            const statusLabel =
              status === 'past'
                ? 'Past date'
                : status === 'booked'
                  ? 'Fully booked'
                  : status === 'limited'
                    ? 'Limited availability, 1 slot left'
                    : 'Open';

            return (
              <button
                key={cell.isoDate}
                type="button"
                disabled={status === 'past' || disabled}
                aria-pressed={isSelected || isInspectedBooked}
                aria-label={`${formatLongDateManila(cell.isoDate)} — ${statusLabel}`}
                onClick={() => handleSelectDay(cell.isoDate)}
                className={cn(
                  'empress-press editorial-nums relative flex min-h-11 flex-col items-center justify-center rounded-xs border px-1 py-1.5 font-sans text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold-ink sm:min-h-13',
                  status === 'past' &&
                    'cursor-not-allowed border-transparent bg-transparent text-ink-muted/45 line-through',
                  status === 'open' &&
                    !isSelected &&
                    'cursor-pointer border-border-light bg-ivory text-ink hover:border-navy',
                  status === 'limited' &&
                    !isSelected &&
                    'cursor-pointer border-warning-light/55 bg-ivory text-ink hover:border-warning-light',
                  status === 'booked' &&
                    !isInspectedBooked &&
                    'cursor-pointer border-border-light bg-ivory-alt text-ink-muted line-through hover:border-error-light/60',
                  isInspectedBooked &&
                    'cursor-pointer border-error-light bg-ivory text-error-light',
                  isSelected &&
                    'cursor-pointer border-navy bg-navy font-medium text-ivory',
                  isToday && !isSelected && status !== 'past' && 'ring-1 ring-inset ring-gold-ink/60',
                )}
              >
                <span className="leading-none">{cell.dayNumber}</span>

                {status === 'open' ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 h-1.5 w-1.5 rounded-full',
                      isSelected ? 'bg-gold' : 'bg-success-light',
                    )}
                  />
                ) : null}

                {status === 'limited' ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1 text-[10px] leading-none font-medium',
                      isSelected ? 'text-gold' : 'text-warning-light',
                    )}
                  >
                    1 left
                  </span>
                ) : null}

                {status === 'booked' ? (
                  <span
                    aria-hidden="true"
                    className="mt-1 text-[10px] leading-none font-medium text-error-light"
                  >
                    Full
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected / Inspected Date Detail & Time Picker */}
      <div className="mt-5 border-t border-border-light pt-5">
        {!activeDetailDate ? (
          <p className="flex items-center gap-2 font-sans text-xs leading-relaxed text-ink-secondary">
            <CalendarClock className="h-4 w-4 shrink-0 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
            Select any open date above to check time slots and pre-fill your inquiry below.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-serif text-xl font-normal text-ink">
                {formatLongDateManila(activeDetailDate)}
              </p>

              <span
                className={cn(
                  'rounded-xs border px-2.5 py-1 font-sans text-xs font-medium uppercase tracking-[0.12em]',
                  activeStatus === 'booked' &&
                    'border-error-light/40 bg-ivory text-error-light',
                  activeStatus === 'limited' &&
                    'border-warning-light/50 bg-ivory text-warning-light',
                  activeStatus === 'open' &&
                    'border-success-light/40 bg-ivory text-success-light',
                )}
              >
                {activeStatus === 'booked'
                  ? 'Fully Booked'
                  : activeStatus === 'limited'
                    ? '1 Slot Left'
                    : 'Open'}
              </span>
            </div>

            {activeStatus === 'booked' ? (
              <p className="rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory px-4 py-3 font-sans text-xs leading-relaxed text-ink-secondary">
                {activeSummary?.allDay
                  ? 'This date is unavailable for new bookings (studio schedule blocked). '
                  : 'Both event slots or all 5-hour windows are booked on this date. '}
                Please choose another open date on the calendar, or message us directly on Facebook or Instagram to join the waitlist.
              </p>
            ) : (
              <>
                {activeMergedWindows.length > 0 ? (
                  <div className="rounded-xs border border-border-light border-l-2 border-l-warning-light bg-ivory px-4 py-3">
                    <p className="font-sans text-xs font-medium uppercase tracking-[0.12em] text-warning-light">
                      Unavailable Windows (Incl. 1.5 hr Buffer)
                    </p>
                    <ul className="mt-1.5 space-y-1 font-sans text-xs text-ink-secondary">
                      {activeMergedWindows.map((window) => (
                        <li
                          key={`${window.startMin}-${window.endMin}`}
                          className="editorial-nums flex items-center gap-1.5"
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0 text-warning-light" strokeWidth={1.5} aria-hidden="true" />
                          <span>
                            {formatBusyWindowLabel(window)} unavailable
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink">
                      Preferred Start Time{' '}
                      <span className="font-normal normal-case tracking-normal text-ink-muted">
                        (optional &middot; 5-hr session)
                      </span>
                    </p>
                    {selectedStartTime && activeDetailDate === selectedDate ? (
                      <p className="editorial-nums font-sans text-xs font-medium text-navy">
                        {formatSessionRange(selectedStartTime)} PHT
                      </p>
                    ) : null}
                  </div>

                  <div
                    role="group"
                    aria-label="Available start times for selected date"
                    className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-7"
                  >
                    {QUICK_HOUR_SLOTS.map((slot) => {
                      const conflicting = isStartTimeConflicting(slot, activeSummary);
                      const isPicked =
                        activeDetailDate === selectedDate && selectedStartTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={conflicting || disabled}
                          aria-pressed={isPicked}
                          aria-disabled={conflicting || disabled}
                          onClick={() => handlePickTime(slot)}
                          className={cn(
                            'empress-press editorial-nums min-h-10 cursor-pointer rounded-xs border px-2 font-sans text-xs font-medium transition-colors duration-150',
                            conflicting &&
                              'cursor-not-allowed border-border-light bg-ivory-alt text-ink-muted/50 line-through',
                            !conflicting &&
                              !isPicked &&
                              'border-border-light-strong bg-ivory text-ink-secondary hover:border-navy hover:text-navy',
                            isPicked &&
                              'border-navy bg-navy text-ivory',
                          )}
                        >
                          {minutesToTime12h(timeToMinutes(slot)).replace(':00 ', ' ')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Honest sync status footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border-light pt-3.5 font-sans text-xs text-ink-muted">
        {availability?.error ? (
          <p className="flex items-center gap-1.5 text-warning-light">
            <RefreshCw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {availability.error}
          </p>
        ) : isLiveSynced ? (
          <p>
            Synced with Empress studio calendar &middot; Up to 2 events/day with 1.5 hr setup/travel buffer (PHT).
            {availability?.stale ? ' Showing recent cached schedule.' : ''}
          </p>
        ) : (
          <p>
            Select your preferred date and start time &mdash; our team confirms live availability manually within 24 hours.
          </p>
        )}
      </div>
    </section>
  );
}
