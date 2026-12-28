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
  'Full-Event Photobooth (2×8 Cut to 1×4 Strips)',
  'Full-Event Photobooth (4×6 Landscape Cards)',
  'Borderless / Custom Print Format Request',
  'Custom Strip Design + Full-Event Package',
  'Unsure — Need Recommendation',
] as const;

export type PreferredServiceOption = (typeof PREFERRED_SERVICE_OPTIONS)[number];

export interface BookingInquiryInput {
  clientName: string;
  contactInfo: string; // Email, phone, or messaging handle
  eventName: string;
  eventType: BookingEventType;
  eventDate: string; // YYYY-MM-DD
  eventLocation: string;
  expectedGuests: number;
  preferredService: string;
  additionalRequirements?: string;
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
