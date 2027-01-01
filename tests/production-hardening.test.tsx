import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  PRELOAD_RELOAD_STORAGE_KEY,
  installPreloadErrorRecovery,
} from '@/lib/preloadRecovery';
import { BookPage } from '@/pages/BookPage';
import { PREFERRED_SERVICE_OPTIONS } from '@/types';
import { submitBookingInquiry } from '@/services/bookingService';

vi.mock('@/services/bookingService', () => ({
  submitBookingInquiry: vi.fn(),
  generateReferenceCode: vi.fn(() => 'EMP-270102-PRT001'),
}));

vi.mock('@/services/availabilityService', () => ({
  fetchCalendarAvailability: vi.fn().mockResolvedValue({
    configured: false,
    timezone: 'Asia/Manila',
    sessionHours: 5,
    bufferMinutes: 90,
    maxEventsPerDay: 2,
    from: '2027-01-01',
    to: '2027-01-31',
    days: {},
    fetchedAt: '2027-01-01T00:00:00Z',
  }),
  clearAvailabilityCache: vi.fn(),
}));

const mockedSubmit = vi.mocked(submitBookingInquiry);

function createMockWindow(options?: {
  throwOnStorage?: boolean;
  initialStorage?: Record<string, string>;
}) {
  const listeners = new Map<string, Array<(event: Event) => void>>();
  const store = new Map<string, string>(Object.entries(options?.initialStorage ?? {}));
  const reload = vi.fn();

  const mockWindow = {
    location: { reload },
    sessionStorage: {
      getItem: vi.fn((key: string) => {
        if (options?.throwOnStorage) throw new Error('Storage disabled');
        return store.get(key) ?? null;
      }),
      setItem: vi.fn((key: string, value: string) => {
        if (options?.throwOnStorage) throw new Error('Storage disabled');
        store.set(key, value);
      }),
    },
    addEventListener: vi.fn((type: string, handler: (event: Event) => void) => {
      const list = listeners.get(type) ?? [];
      list.push(handler);
      listeners.set(type, list);
    }),
    removeEventListener: vi.fn((type: string, handler: (event: Event) => void) => {
      const list = listeners.get(type) ?? [];
      listeners.set(
        type,
        list.filter((fn) => fn !== handler),
      );
    }),
  } as unknown as Window;

  function dispatchPreloadError() {
    const event = new Event('vite:preloadError', { cancelable: true });
    for (const handler of listeners.get('vite:preloadError') ?? []) {
      handler(event);
    }
    return event;
  }

  return { mockWindow, reload, store, dispatchPreloadError };
}

describe('vite:preloadError recovery (src/lib/preloadRecovery.ts)', () => {
  it('reloads once per cooldown window and prevents rapid reload loops', () => {
    let currentTime = 1_000_000;
    const { mockWindow, reload, store, dispatchPreloadError } = createMockWindow();
    const cleanup = installPreloadErrorRecovery(mockWindow, {
      cooldownMs: 30_000,
      now: () => currentTime,
    });

    const firstEvent = dispatchPreloadError();
    expect(firstEvent.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(store.get(PRELOAD_RELOAD_STORAGE_KEY)).toBe(String(currentTime));

    // Second failure within 30s cooldown must NOT trigger another reload
    currentTime += 10_000;
    const secondEvent = dispatchPreloadError();
    expect(secondEvent.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    // After cooldown expires, recovery reload is allowed again
    currentTime += 25_000;
    const thirdEvent = dispatchPreloadError();
    expect(thirdEvent.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);

    cleanup();
    const afterCleanup = dispatchPreloadError();
    expect(afterCleanup.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('falls back to a single in-memory reload when sessionStorage throws', () => {
    const { mockWindow, reload, dispatchPreloadError } = createMockWindow({
      throwOnStorage: true,
    });
    const cleanup = installPreloadErrorRecovery(mockWindow);

    const first = dispatchPreloadError();
    expect(first.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);

    const second = dispatchPreloadError();
    expect(second.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    cleanup();
  });
});

describe('Mobile viewport & print receipt hardening', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('index.html enables viewport-fit=cover and interactive-widget without disabling pinch zoom', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    const viewportMatch = html.match(/<meta\s+name="viewport"\s+content="([^"]+)"/i);
    expect(viewportMatch).not.toBeNull();
    const content = viewportMatch![1];
    expect(content).toContain('viewport-fit=cover');
    expect(content).toContain('interactive-widget=resizes-content');
    expect(content).not.toMatch(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1/i);
  });

  it('BookPage confirmation renders Print / Save PDF button and calls window.print()', async () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    mockedSubmit.mockResolvedValue({
      success: true,
      mode: 'edge-function',
      referenceId: 'EMP-270102-PRT001',
      message: 'Inquiry received.',
    });

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 25);
    const isoDate = `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(futureDate.getDate()).padStart(2, '0')}`;

    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Taylor Go' },
    });
    fireEvent.change(screen.getByLabelText(/email, phone, or handle/i), {
      target: { value: 'taylor@example.test' },
    });
    fireEvent.change(screen.getByLabelText(/event type/i), {
      target: { value: 'Birthdays' },
    });
    fireEvent.change(screen.getByLabelText(/event date/i), {
      target: { value: isoDate },
    });
    fireEvent.change(screen.getByLabelText(/venue \/ city in cebu/i), {
      target: { value: 'Cebu City' },
    });
    fireEvent.change(screen.getByLabelText(/expected guests/i), {
      target: { value: '100' },
    });
    fireEvent.change(screen.getByLabelText(/preferred print format/i), {
      target: { value: PREFERRED_SERVICE_OPTIONS[0] },
    });

    fireEvent.click(screen.getByRole('button', { name: /check availability/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('EMP-270102-PRT001');
    });

    const printBtn = screen.getByRole('button', { name: /print \/ save pdf/i });
    fireEvent.click(printBtn);
    expect(printSpy).toHaveBeenCalledTimes(1);

    printSpy.mockRestore();
  });
});
