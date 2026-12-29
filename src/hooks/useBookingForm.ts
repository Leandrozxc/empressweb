import { useCallback, useRef, useState } from 'react';
import { useForm, type DefaultValues, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { submitBookingInquiry } from '@/services/bookingService';
import {
  BOOKING_EVENT_TYPES,
  type BookingEventType,
  type BookingInquiryInput,
  type BookingSubmissionResult,
} from '@/types';

const EVENT_TYPE_TUPLE = [
  BOOKING_EVENT_TYPES[0],
  ...BOOKING_EVENT_TYPES.slice(1),
] as [BookingEventType, ...BookingEventType[]];

export function getTodayManilaIsoDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const bookingInquirySchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  contactInfo: z
    .string()
    .trim()
    .min(3, 'Please enter an email address, phone number, or messaging handle.')
    .max(200, 'Contact details must be 200 characters or fewer.'),
  eventName: z
    .string()
    .trim()
    .max(160, 'Event name must be 160 characters or fewer.'),
  eventType: z.enum(EVENT_TYPE_TUPLE, {
    errorMap: () => ({ message: 'Please select an event type.' }),
  }),
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid event date.')
    .refine(
      (value) => {
        const [yearStr, monthStr, dayStr] = value.split('-');
        const year = Number(yearStr);
        const month = Number(monthStr);
        const day = Number(dayStr);
        const parsed = new Date(Date.UTC(year, month - 1, day));
        const isExactCalendarDate =
          !Number.isNaN(parsed.getTime()) &&
          parsed.getUTCFullYear() === year &&
          parsed.getUTCMonth() === month - 1 &&
          parsed.getUTCDate() === day;
        return isExactCalendarDate && value >= getTodayManilaIsoDate();
      },
      { message: 'Please choose a valid future event date (or today).' },
    ),
  eventLocation: z
    .string()
    .trim()
    .min(2, 'Please enter the venue or city in Cebu.')
    .max(240, 'Location must be 240 characters or fewer.'),
  expectedGuests: z
    .number({
      invalid_type_error: 'Please enter an estimated guest count.',
      required_error: 'Please enter an estimated guest count.',
    })
    .int('Guest count must be a whole number.')
    .min(1, 'Guest count must be at least 1.')
    .max(5000, 'Please enter a guest count of 5,000 or fewer.'),
  preferredService: z
    .string()
    .trim()
    .min(2, 'Please select a preferred service option.')
    .max(160, 'Preferred service must be 160 characters or fewer.'),
  additionalRequirements: z
    .string()
    .trim()
    .max(1500, 'Additional notes must be 1,500 characters or fewer.')
    .optional(),
});

const DEFAULT_VALUES: DefaultValues<BookingInquiryInput> = {
  clientName: '',
  contactInfo: '',
  eventName: '',
  eventDate: '',
  eventLocation: '',
  preferredService: '',
  additionalRequirements: '',
};

export function useBookingForm(): {
  form: UseFormReturn<BookingInquiryInput>;
  isSubmitting: boolean;
  result: BookingSubmissionResult | null;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  resetInquiry: () => void;
} {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<BookingSubmissionResult | null>(null);
  const inFlightRef = useRef(false);

  const form = useForm<BookingInquiryInput>({
    resolver: zodResolver(bookingInquirySchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  const handleValidSubmit = useCallback(
    async (data: BookingInquiryInput) => {
      form.clearErrors();
      setIsSubmitting(true);
      setResult(null);

      try {
        const sanitized: BookingInquiryInput = {
          ...data,
          eventName: data.eventName?.trim() || `${data.eventType} Inquiry`,
          additionalRequirements: data.additionalRequirements?.trim() || undefined,
        };
        const submission = await submitBookingInquiry(sanitized);

        if (!submission.success && submission.fieldErrors) {
          (
            Object.entries(submission.fieldErrors) as Array<
              [keyof BookingInquiryInput, string | undefined]
            >
          ).forEach(([field, message]) => {
            if (message) {
              form.setError(field, { type: 'server', message });
            }
          });
        }

        setResult(submission);
      } catch (err) {
        setResult({
          success: false,
          mode: 'supabase',
          message:
            err instanceof Error
              ? err.message
              : 'Something went wrong while sending your inquiry. Please try again.',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [form],
  );

  const onSubmit = useCallback(
    async (e?: React.BaseSyntheticEvent) => {
      if (inFlightRef.current) {
        e?.preventDefault();
        return;
      }
      inFlightRef.current = true;
      try {
        await form.handleSubmit(handleValidSubmit)(e);
      } finally {
        inFlightRef.current = false;
      }
    },
    [form, handleValidSubmit],
  );

  const resetInquiry = useCallback(() => {
    form.reset(DEFAULT_VALUES);
    setResult(null);
  }, [form]);

  return {
    form,
    isSubmitting,
    result,
    onSubmit,
    resetInquiry,
  };
}
