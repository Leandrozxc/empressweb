import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { parseIcalAvailability } from '../supabase/functions/get-calendar-availability/ical';
import {
  formatBusyWindowLabel,
  formatSessionRange,
  getDayAvailabilityState,
  isStartTimeConflicting,
  mergeBusyWindows,
  shiftMonth,
} from '@/lib/availability';
import { fetchCalendarAvailability } from '@/services/availabilityService';
import { submitBookingInquiry } from '@/services/bookingService';
import { BookPage } from '@/pages/BookPage';
import { getTodayManilaIsoDate } from '@/hooks/useBookingForm';

vi.mock('@/services/availabilityService', () => ({
  fetchCalendarAvailability: vi.fn(),
  clearAvailabilityCache: vi.fn(),
}));

vi.mock('@/services/bookingService', () => ({
  submitBookingInquiry: vi.fn(),
  generateReferenceCode: vi.fn(() => 'EMP-261231-CAL001'),
}));

const mockedFetchAvailability = vi.mocked(fetchCalendarAvailability);
const mockedSubmitBooking = vi.mocked(submitBookingInquiry);

function buildIcs(events: string[]): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Empress and Co.//Test//EN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

describe('parseIcalAvailability (pure RFC 5545 parser)', () => {
  it('parses UTC Z, TZID=Asia/Manila, and non-Manila TZID events with 90m before/after buffer and strips all PII', () => {
    const ics = buildIcs([
      // 2027-01-15 14:00–19:00 Asia/Manila (06:00Z–11:00Z)
      'BEGIN:VEVENT',
      'UID:secret-uid-1@example.test',
      'SUMMARY:Maria Santos Secret Debut',
      'LOCATION:Grand Ballroom Private Venue',
      'DESCRIPTION:Phone 0917-555-9999 VIP guest list',
      'ATTENDEE:mailto:vip@example.test',
      'DTSTART:20270115T060000Z',
      'DTEND:20270115T110000Z',
      'END:VEVENT',
      // 2027-01-16 10:00–15:00 Asia/Manila explicit TZID
      'BEGIN:VEVENT',
      'UID:secret-uid-2@example.test',
      'SUMMARY:Confidential Corporate Gala',
      'DTSTART;TZID=Asia/Manila:20270116T100000',
      'DTEND;TZID=Asia/Manila:20270116T150000',
      'END:VEVENT',
      // 2027-01-17 00:00–05:00 UTC => 08:00–13:00 Asia/Manila via Asia/Tokyo (09:00–14:00 JST)
      'BEGIN:VEVENT',
      'UID:secret-uid-3@example.test',
      'SUMMARY:Tokyo TZ Test',
      'DTSTART;TZID=Asia/Tokyo:20270117T090000',
      'DTEND;TZID=Asia/Tokyo:20270117T140000',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-01-01', '2027-01-31');

    // Privacy check: zero PII strings anywhere in serialized output
    const serialized = JSON.stringify(result);
    expect(serialized).not.toMatch(/Maria Santos|Grand Ballroom|0917-555-9999|vip@example|Confidential|secret-uid|Tokyo TZ/);

    // 2027-01-15: 14:00–19:00 (840–1140) with 90m buffer => 12:30–20:30 (750–1230)
    expect(result['2027-01-15']).toEqual({
      status: 'limited',
      allDay: false,
      eventCount: 1,
      busyBlocks: [
        {
          startMin: 840,
          endMin: 1140,
          blockedStartMin: 750,
          blockedEndMin: 1230,
        },
      ],
    });

    // 2027-01-16: 10:00–15:00 (600–900) buffered 08:30–16:30 (510–990)
    expect(result['2027-01-16']?.status).toBe('limited');
    expect(result['2027-01-16']?.busyBlocks[0]).toEqual({
      startMin: 600,
      endMin: 900,
      blockedStartMin: 510,
      blockedEndMin: 990,
    });

    // 2027-01-17: 09:00–14:00 JST === 08:00–13:00 PHT (480–780), buffered 06:30–14:30 (390–870)
    expect(result['2027-01-17']?.status).toBe('limited');
    expect(result['2027-01-17']?.busyBlocks[0]).toEqual({
      startMin: 480,
      endMin: 780,
      blockedStartMin: 390,
      blockedEndMin: 870,
    });

    // Completely open days are omitted
    expect(result['2027-01-18']).toBeUndefined();
  });

  it('marks a day booked when 2 non-overlapping events occur', () => {
    const ics = buildIcs([
      'BEGIN:VEVENT',
      'DTSTART;TZID=Asia/Manila:20270210T080000',
      'DTEND;TZID=Asia/Manila:20270210T110000',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'DTSTART;TZID=Asia/Manila:20270210T160000',
      'DTEND;TZID=Asia/Manila:20270210T210000',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-02-01', '2027-02-28');
    expect(result['2027-02-10']?.status).toBe('booked');
    expect(result['2027-02-10']?.eventCount).toBe(2);
    expect(result['2027-02-10']?.busyBlocks).toHaveLength(2);
  });

  it('marks all-day VALUE=DATE events booked and respects exclusive DTEND', () => {
    const ics = buildIcs([
      'BEGIN:VEVENT',
      'DTSTART;VALUE=DATE:20270310',
      'DTEND;VALUE=DATE:20270312',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-03-01', '2027-03-31');
    expect(result['2027-03-10']?.status).toBe('booked');
    expect(result['2027-03-10']?.allDay).toBe(true);
    expect(result['2027-03-11']?.status).toBe('booked');
    expect(result['2027-03-11']?.allDay).toBe(true);
    // Exclusive DTEND means 2027-03-12 stays open
    expect(result['2027-03-12']).toBeUndefined();
  });

  it('ignores STATUS:CANCELLED and TRANSP:TRANSPARENT events', () => {
    const ics = buildIcs([
      'BEGIN:VEVENT',
      'STATUS:CANCELLED',
      'DTSTART;TZID=Asia/Manila:20270405T130000',
      'DTEND;TZID=Asia/Manila:20270405T180000',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'TRANSP:TRANSPARENT',
      'DTSTART;TZID=Asia/Manila:20270406T130000',
      'DTEND;TZID=Asia/Manila:20270406T180000',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-04-01', '2027-04-30');
    expect(result).toEqual({});
  });

  it('expands weekly RRULE and skips EXDATE occurrences', () => {
    const ics = buildIcs([
      'BEGIN:VEVENT',
      'UID:weekly-hold@example.test',
      'DTSTART;TZID=Asia/Manila:20270501T140000',
      'DTEND;TZID=Asia/Manila:20270501T190000',
      'RRULE:FREQ=WEEKLY;COUNT=4',
      'EXDATE;TZID=Asia/Manila:20270515T140000',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-05-01', '2027-05-31');
    expect(result['2027-05-01']?.status).toBe('limited');
    expect(result['2027-05-08']?.status).toBe('limited');
    expect(result['2027-05-15']).toBeUndefined();
    expect(result['2027-05-22']?.status).toBe('limited');
  });

  it('ignores overnight post-buffer spillover before 06:00 and does not inflate next-day eventCount', () => {
    const ics = buildIcs([
      // 19:00–23:30 on 2027-06-10 -> after-buffer 23:30–01:00 on 2027-06-11 (before 06:00 bookable hours)
      'BEGIN:VEVENT',
      'DTSTART;TZID=Asia/Manila:20270610T190000',
      'DTEND;TZID=Asia/Manila:20270610T233000',
      'END:VEVENT',
      // 20:00–01:00 spanning midnight -> still ends before 06:00 so June 12 stays completely open
      'BEGIN:VEVENT',
      'DTSTART;TZID=Asia/Manila:20270611T200000',
      'DTEND;TZID=Asia/Manila:20270612T010000',
      'END:VEVENT',
      // 23:00–05:30 ending at 05:30 -> after-buffer reaches 07:00, which blocks 06:00 on June 14
      'BEGIN:VEVENT',
      'DTSTART;TZID=Asia/Manila:20270613T230000',
      'DTEND;TZID=Asia/Manila:20270614T053000',
      'END:VEVENT',
    ]);

    const result = parseIcalAvailability(ics, '2027-06-01', '2027-06-30');
    expect(result['2027-06-10']?.status).toBe('limited');
    expect(result['2027-06-10']?.busyBlocks[0]?.blockedStartMin).toBe(1050); // 17:30
    expect(result['2027-06-10']?.busyBlocks[0]?.blockedEndMin).toBe(1440); // 24:00

    // June 11 only has June 10's 00:00–01:00 buffer (ignored) + its own evening 20:00 event (limited, eventCount 1)
    expect(result['2027-06-11']?.eventCount).toBe(1);
    expect(result['2027-06-11']?.status).toBe('limited');

    // June 12 has only 00:00–02:30 spillover from June 11's late event => completely open (omitted)
    expect(result['2027-06-12']).toBeUndefined();

    // June 14 has after-buffer ending at 07:00 (420 > 360) => blocks 06:00 candidate => limited, eventCount 0
    expect(result['2027-06-14']?.status).toBe('limited');
    expect(result['2027-06-14']?.eventCount).toBe(0);
    expect(result['2027-06-14']?.busyBlocks[0]?.blockedEndMin).toBe(420);
  });
});

describe('availability helper utilities', () => {
  it('merges overlapping buffered blocks, formats session ranges, and detects conflicts', () => {
    const merged = mergeBusyWindows([
      { startMin: 540, endMin: 720, blockedStartMin: 450, blockedEndMin: 810 },
      { startMin: 840, endMin: 1080, blockedStartMin: 750, blockedEndMin: 1170 },
    ]);
    expect(merged).toEqual([{ startMin: 450, endMin: 1170 }]);
    expect(formatBusyWindowLabel(merged[0])).toBe('7:30 AM – 7:30 PM');
    expect(formatSessionRange('14:00')).toBe('2:00 PM – 7:00 PM');
    expect(formatSessionRange('20:00')).toBe('8:00 PM – 1:00 AM (+1 day)');

    const summary = {
      status: 'limited' as const,
      allDay: false,
      eventCount: 1,
      busyBlocks: [
        { startMin: 840, endMin: 1140, blockedStartMin: 750, blockedEndMin: 1230 }, // 12:30 PM – 8:30 PM
      ],
    };

    // 07:00–12:00 ends before 12:30 buffer => open
    expect(isStartTimeConflicting('07:00', summary)).toBe(false);
    // 08:00–13:00 overlaps 12:30 buffer => conflicting
    expect(isStartTimeConflicting('08:00', summary)).toBe(true);
    // 14:00–19:00 overlaps => conflicting
    expect(isStartTimeConflicting('14:00', summary)).toBe(true);

    expect(getDayAvailabilityState('2020-01-01', '2026-12-31')).toBe('past');
    expect(getDayAvailabilityState('2027-01-01', '2026-12-31')).toBe('open');
  });
});

describe('AvailabilityCalendar integration on /book', () => {
  const todayIso = getTodayManilaIsoDate();
  const [ty, tm] = todayIso.split('-').map(Number);
  const nextMonth = shiftMonth(ty, tm, 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  const limitedDate = `${nextMonth.year}-${pad(nextMonth.month)}-15`;
  const bookedDate = `${nextMonth.year}-${pad(nextMonth.month)}-16`;
  const openDate = `${nextMonth.year}-${pad(nextMonth.month)}-17`;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows live limited/booked states, disables conflicting start times, and syncs chosen date & time into submitted inquiry', async () => {
    mockedFetchAvailability.mockResolvedValue({
      configured: true,
      timezone: 'Asia/Manila',
      sessionHours: 5,
      bufferMinutes: 90,
      maxEventsPerDay: 2,
      from: todayIso,
      to: `${nextMonth.year}-${pad(nextMonth.month)}-28`,
      days: {
        [limitedDate]: {
          status: 'limited',
          allDay: false,
          eventCount: 1,
          busyBlocks: [
            {
              startMin: 840, // 2:00 PM
              endMin: 1140, // 7:00 PM
              blockedStartMin: 750, // 12:30 PM
              blockedEndMin: 1230, // 8:30 PM
            },
          ],
        },
        [bookedDate]: {
          status: 'booked',
          allDay: true,
          eventCount: 1,
          busyBlocks: [],
        },
      },
      fetchedAt: '2026-12-31T05:00:00.000Z',
    });

    mockedSubmitBooking.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-261231-CAL001',
      message: 'Received.',
    });

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    // Move to next month where our fixtures live
    fireEvent.click(screen.getByRole('button', { name: /next month/i }));

    await waitFor(() => {
      expect(screen.getByText(/synced with empress studio calendar/i)).toBeInTheDocument();
    });

    // Click limited date (15th)
    const limitedBtn = screen.getByRole('button', { name: new RegExp(`15, ${nextMonth.year}.*limited`, 'i') });
    fireEvent.click(limitedBtn);

    expect(screen.getByText(/12:30 PM – 8:30 PM unavailable/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event date/i)).toHaveValue(limitedDate);

    // 2 PM conflicts with buffered window; 7 AM is open
    const slot2Pm = screen.getByRole('button', { name: '2 PM' });
    const slot7Am = screen.getByRole('button', { name: '7 AM' });
    expect(slot2Pm).toBeDisabled();
    expect(slot7Am).not.toBeDisabled();

    // Pick 7 AM
    fireEvent.click(slot7Am);
    expect(screen.getByLabelText(/preferred start time/i)).toHaveValue('07:00');
    expect(screen.getByText(/7:00 AM – 12:00 PM PHT/i)).toBeInTheDocument();

    // Inspecting a booked date shows waitlist guidance without overwriting the valid selected date
    const bookedBtn = screen.getByRole('button', { name: new RegExp(`16, ${nextMonth.year}.*fully booked`, 'i') });
    fireEvent.click(bookedBtn);
    expect(screen.getByText(/studio schedule blocked/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/event date/i)).toHaveValue(limitedDate);

    // Select an open date, pick 2 PM, fill form, and submit
    const openBtn = screen.getByRole('button', { name: new RegExp(`17, ${nextMonth.year}.*open`, 'i') });
    fireEvent.click(openBtn);
    fireEvent.click(screen.getByRole('button', { name: '2 PM' }));

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Jamie Cruz' } });
    fireEvent.change(screen.getByLabelText(/email, phone, or handle/i), { target: { value: 'jamie@example.test' } });
    fireEvent.change(screen.getByLabelText(/event type/i), { target: { value: 'Birthdays' } });
    fireEvent.change(screen.getByLabelText(/venue \/ city in cebu/i), { target: { value: 'Cebu City' } });
    fireEvent.change(screen.getByLabelText(/expected guests/i), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/preferred print format/i), {
      target: { value: '4×6 Landscape Keepsake Cards' },
    });

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmitBooking).toHaveBeenCalledWith(
        expect.objectContaining({
          eventDate: openDate,
          eventStartTime: '14:00',
        }),
        expect.objectContaining({ referenceCode: 'EMP-261231-CAL001' }),
      );
    });

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('2:00 PM – 7:00 PM PHT');
  }, 15000);

  it('falls back gracefully when Google Calendar is not yet configured', async () => {
    mockedFetchAvailability.mockResolvedValue({
      configured: false,
      timezone: 'Asia/Manila',
      sessionHours: 5,
      bufferMinutes: 90,
      maxEventsPerDay: 2,
      from: todayIso,
      to: todayIso,
      days: {},
      fetchedAt: '2026-12-31T05:00:00.000Z',
    });

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/confirms live availability manually within 24 hours/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/event date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/preferred start time/i)).toBeInTheDocument();
  });

  it('stays usable with a calm notice when calendar fetch errors', async () => {
    mockedFetchAvailability.mockResolvedValue({
      configured: true,
      error: 'Unable to load live calendar right now. You can still select your preferred date and time below.',
      timezone: 'Asia/Manila',
      sessionHours: 5,
      bufferMinutes: 90,
      maxEventsPerDay: 2,
      from: todayIso,
      to: todayIso,
      days: {},
      fetchedAt: '2026-12-31T05:00:00.000Z',
    });

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/unable to load live calendar right now/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/event date/i)).not.toBeDisabled();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('disables same-day past start times, warns when typing a booked date, adjusts conflicts for extended hours, and copies confirmation summary', async () => {
    // Verify same-day past start-time cutoff at 14:00 Manila time (lead 120m => cutoff 16:00)
    expect(
      isStartTimeConflicting('15:00', undefined, 300, {
        isoDate: '2027-01-01',
        todayManilaIso: '2027-01-01',
        nowManilaMinutes: 14 * 60,
      }),
    ).toBe(true);
    expect(
      isStartTimeConflicting('16:00', undefined, 300, {
        isoDate: '2027-01-01',
        todayManilaIso: '2027-01-01',
        nowManilaMinutes: 14 * 60,
      }),
    ).toBe(false);

    // 7-hour session (420 min) starting at 06:00 runs until 13:00, overlapping a 12:30 buffer
    const afternoonBusy = {
      status: 'limited' as const,
      allDay: false,
      eventCount: 1,
      busyBlocks: [
        { startMin: 840, endMin: 1140, blockedStartMin: 750, blockedEndMin: 1230 },
      ],
    };
    expect(isStartTimeConflicting('06:00', afternoonBusy, 300)).toBe(false);
    expect(isStartTimeConflicting('06:00', afternoonBusy, 420)).toBe(true);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    mockedFetchAvailability.mockResolvedValue({
      configured: true,
      timezone: 'Asia/Manila',
      sessionHours: 5,
      bufferMinutes: 90,
      maxEventsPerDay: 2,
      from: todayIso,
      to: `${nextMonth.year}-${pad(nextMonth.month)}-28`,
      days: {
        [bookedDate]: {
          status: 'booked',
          allDay: true,
          eventCount: 1,
          busyBlocks: [],
        },
        [limitedDate]: afternoonBusy,
      },
      fetchedAt: '2027-01-01T05:00:00.000Z',
    });

    mockedSubmitBooking.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-270101-EXT007',
      message: 'Received.',
    });

    render(
      <MemoryRouter initialEntries={['/book?service=4%C3%976+Landscape+Keepsake+Cards&hours=7&ref=KFF+Strip']}>
        <BookPage />
      </MemoryRouter>,
    );

    // Move to next month to load fixtures
    fireEvent.click(screen.getByRole('button', { name: /next month/i }));
    await waitFor(() => {
      expect(screen.getByText(/synced with empress studio calendar/i)).toBeInTheDocument();
    });

    // Query prefills applied
    expect(screen.getByLabelText(/session duration/i)).toHaveValue('7');
    expect(screen.getByLabelText(/preferred print format/i)).toHaveValue('4×6 Landscape Keepsake Cards');
    expect(screen.getByLabelText(/additional notes/i)).toHaveValue('Layout inspiration: KFF Strip');

    // Typing a booked date directly shows inline warning under #eventDate
    fireEvent.change(screen.getByLabelText(/event date/i), { target: { value: bookedDate } });
    expect(await screen.findByText(/currently marked/i)).toHaveTextContent(/fully booked/i);

    // Switch to open date with 7h duration and submit
    fireEvent.change(screen.getByLabelText(/event date/i), { target: { value: openDate } });
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Sam Lee' } });
    fireEvent.change(screen.getByLabelText(/email, phone, or handle/i), { target: { value: 'sam@example.test' } });
    fireEvent.change(screen.getByLabelText(/event type/i), { target: { value: 'Birthdays' } });
    fireEvent.change(screen.getByLabelText(/venue \/ city in cebu/i), { target: { value: 'Mandaue City' } });
    fireEvent.change(screen.getByLabelText(/expected guests/i), { target: { value: '120' } });

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(mockedSubmitBooking).toHaveBeenCalledWith(
        expect.objectContaining({
          eventDate: openDate,
          sessionHours: 7,
        }),
        expect.anything(),
      );
    });

    // Confirmation card displays 7 hours and supports 1-tap Copy Reference & Summary
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('7 hours');
    expect(screen.getByRole('link', { name: /save tentative reminder/i })).toHaveAttribute(
      'href',
      expect.stringContaining('calendar.google.com/calendar/render'),
    );

    fireEvent.click(screen.getByRole('button', { name: /copy reference & summary/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('EMP-270101-EXT007'));
    });
  });
});
