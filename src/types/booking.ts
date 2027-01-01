import type { PortfolioCategory } from './portfolio';

export type BookingEventType = PortfolioCategory | 'Other';

export const BOOKING_EVENT_TYPES: readonly BookingEventType[] = [
  'Birthdays',
  'University Events',
  'Corporate Events',
  'Weddings & Celebrations',
  'Private Events',
  'Other',
] as const;

export type BookingStatus =
  | 'new'
  | 'reviewing'
  | 'confirmed'
  | 'declined'
  | 'archived';

export const PREFERRED_SERVICE_OPTIONS = [
  '2×8 Twin Strips (Cut into Two 1×4 Keepsakes)',
  '4×6 Landscape Keepsake Cards',
  'Borderless / Custom Print Format',
  'Both 1×4 Strips & 4×6 Cards — Need Quote',
  'Not Sure Yet — Recommend for My Event',
] as const;

export type PreferredServiceOption = (typeof PREFERRED_SERVICE_OPTIONS)[number];

export const SESSION_DURATION_OPTIONS = [
  { hours: 5, label: '5 hours — Standard Package (₱4,000)' },
  { hours: 6, label: '6 hours — +1 extended hr (+₱500)' },
  { hours: 7, label: '7 hours — +2 extended hrs (+₱1,000)' },
  { hours: 8, label: '8 hours — +3 extended hrs (+₱1,500)' },
  { hours: 9, label: '9 hours — +4 extended hrs (+₱2,000)' },
  { hours: 10, label: '10 hours — +5 extended hrs (+₱2,500)' },
] as const;

export interface BookingInquiryInput {
  clientName: string;
  contactInfo: string; // Email, phone, or messaging handle
  eventName: string;
  eventType: BookingEventType;
  eventDate: string; // YYYY-MM-DD
  eventStartTime?: string; // Optional HH:MM (24-hour Asia/Manila)
  sessionHours?: number; // Optional 5..12 (defaults to 5 when omitted)
  eventLocation: string;
  expectedGuests: number;
  preferredService: string;
  additionalRequirements?: string;
}

export interface CalendarBusyBlock {
  startMin: number;
  endMin: number;
  blockedStartMin: number;
  blockedEndMin: number;
}

export type DayAvailabilityStatus = 'past' | 'open' | 'limited' | 'booked';

export interface CalendarDaySummary {
  status: 'open' | 'limited' | 'booked';
  allDay: boolean;
  eventCount: number;
  busyBlocks: CalendarBusyBlock[];
}

export interface CalendarAvailabilityResponse {
  configured: boolean;
  stale?: boolean;
  error?: string;
  timezone: string;
  sessionHours: number;
  bufferMinutes: number;
  maxEventsPerDay: number;
  from: string;
  to: string;
  days: Record<string, CalendarDaySummary>;
  fetchedAt: string;
}

export interface BookingInquiryRecord extends BookingInquiryInput {
  id: string;
  status: BookingStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingSubmissionResult {
  success: boolean;
  referenceId?: string;
  message: string;
  mode: 'supabase' | 'edge-function' | 'local-preview';
  fieldErrors?: Partial<Record<keyof BookingInquiryInput, string>>;
}
