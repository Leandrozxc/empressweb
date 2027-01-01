import { useCallback, useRef, useState } from 'react';
import { useForm, type DefaultValues, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { submitBookingInquiry, generateReferenceCode } from '@/services/bookingService';
import {
  calculatePackageEstimate,
  mapPreferredServiceToFormatId,
  mergeDiscountIntoNotes,
  type DiscountOption,
} from '@/lib/pricing';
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
    .min(5, 'Please enter a valid email address, mobile number, or social handle.')
    .max(200, 'Contact details must be 200 characters or fewer.')
    .refine(
      (value) => {
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        const digitCount = (value.match(/\d/g) ?? []).length;
        const isPhone = digitCount >= 7;
        const isHandle = /^@[^\s]{2,}$/.test(value);
        const isDescriptiveChannel =
          value.length >= 6 && /[a-zA-Z0-9]/.test(value) && /\s|[:./_-]/.test(value);
        return isEmail || isPhone || isHandle || isDescriptiveChannel;
      },
      {
        message:
          'Please enter a valid email, mobile number (7+ digits), or @handle so we can reach you.',
      },
    ),
  eventName: z
    .string()
    .trim()
    .max(160, 'Event name must be 160 characters or fewer.')
    .refine((value) => value.length === 0 || value.length >= 2, {
      message: 'Event title must be at least 2 characters, or leave it blank.',
    }),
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
      { message: 'Please choose today or a future event date (Philippine Time).' },
    ),
  eventStartTime: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
      { message: 'Please select a valid preferred start time.' },
    )
    .optional(),
  sessionHours: z
    .number()
    .int('Session duration must be a whole number of hours.')
    .min(5, 'Minimum session is 5 hours.')
    .max(12, 'Please use notes for sessions over 12 hours.')
    .optional(),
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
    .min(2, 'Please select a preferred print format.')
    .max(160, 'Preferred print format must be 160 characters or fewer.'),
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
  eventStartTime: '',
  sessionHours: 5,
  eventLocation: '',
  preferredService: '',
  additionalRequirements: '',
};

export function useBookingForm(): {
  form: UseFormReturn<BookingInquiryInput>;
  isSubmitting: boolean;
  result: BookingSubmissionResult | null;
  submittedInquiry: BookingInquiryInput | null;
  honeypot: string;
  setHoneypot: (value: string) => void;
  discountOption: DiscountOption;
  setDiscountOption: (value: DiscountOption) => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  resetInquiry: () => void;
} {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<BookingSubmissionResult | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<BookingInquiryInput | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [discountOption, setDiscountOption] = useState<DiscountOption>('none');
  const inFlightRef = useRef(false);
  const pendingAttemptRef = useRef<{ payloadKey: string; referenceCode: string } | null>(null);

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
        const trimmedStartTime = data.eventStartTime?.trim();
        const estimate = calculatePackageEstimate({
          sessionHours: data.sessionHours ?? 5,
          discount: discountOption,
          printFormat: mapPreferredServiceToFormatId(data.preferredService),
        });
        const mergedNotes = mergeDiscountIntoNotes(
          data.additionalRequirements,
          discountOption,
          estimate.estimatedTotalPhp,
        );
        const sanitized: BookingInquiryInput = {
          ...data,
          eventName: data.eventName?.trim() || `${data.eventType} Inquiry`,
          additionalRequirements: mergedNotes,
        };
        if (trimmedStartTime) {
          sanitized.eventStartTime = trimmedStartTime;
        } else {
          delete sanitized.eventStartTime;
        }
        if (typeof data.sessionHours === 'number' && data.sessionHours > 5) {
          sanitized.sessionHours = data.sessionHours;
        } else {
          delete sanitized.sessionHours;
        }
        const payloadKey = JSON.stringify(sanitized);
        if (pendingAttemptRef.current?.payloadKey !== payloadKey) {
          pendingAttemptRef.current = {
            payloadKey,
            referenceCode:
              typeof generateReferenceCode === 'function'
                ? generateReferenceCode('EMP')
                : '',
          };
        }
        const referenceCode = pendingAttemptRef.current.referenceCode || undefined;
        const options =
          referenceCode || honeypot
            ? {
                ...(referenceCode ? { referenceCode } : {}),
                ...(honeypot ? { honeypot } : {}),
              }
            : undefined;
        const submission = options
          ? await submitBookingInquiry(sanitized, options)
          : await submitBookingInquiry(sanitized);

        if (submission.success) {
          pendingAttemptRef.current = null;
          setSubmittedInquiry(sanitized);
        } else if (submission.fieldErrors) {
          const entries = Object.entries(submission.fieldErrors) as Array<
            [keyof BookingInquiryInput, string | undefined]
          >;
          let focused = false;
          entries.forEach(([field, message]) => {
            if (message) {
              form.setError(field, { type: 'server', message });
              if (!focused) {
                focused = true;
                form.setFocus(field);
              }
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
    [form, honeypot, discountOption],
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
    pendingAttemptRef.current = null;
    setSubmittedInquiry(null);
    setHoneypot('');
    setDiscountOption('none');
    form.reset(DEFAULT_VALUES);
    setResult(null);
  }, [form]);

  return {
    form,
    isSubmitting,
    result,
    submittedInquiry,
    honeypot,
    setHoneypot,
    discountOption,
    setDiscountOption,
    onSubmit,
    resetInquiry,
  };
}
