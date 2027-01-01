import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Info,
  Mail,
  Phone,
  Printer,
  RotateCw,
} from 'lucide-react';
import { getTodayManilaIsoDate, useBookingForm } from '@/hooks/useBookingForm';
import { getContactInfo, OFFICIAL_CONTACT } from '@/config/contact';
import {
  DISCOUNT_OPTIONS,
  calculatePackageEstimate,
  formatPhp,
  mapPreferredServiceToFormatId,
  parseDiscountParam,
} from '@/lib/pricing';
import {
  STANDARD_SESSION_HOURS,
  TIME_SLOT_OPTIONS,
  buildCustomerCalendarReminderUrl,
  buildInquiryShareText,
  formatLongDateManila,
  formatSessionRange,
  isStartTimeConflicting,
} from '@/lib/availability';
import {
  BOOKING_EVENT_TYPES,
  PREFERRED_SERVICE_OPTIONS,
  SESSION_DURATION_OPTIONS,
  type BookingEventType,
  type CalendarDaySummary,
} from '@/types';
import { EASE_OUT } from '@/lib/motion';
import { AvailabilityCalendar } from '@/components/booking/AvailabilityCalendar';
import { BookingEstimateCard } from '@/components/booking/BookingEstimateCard';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { cn } from '@/components/ui/cn';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit Inquiry',
    description: 'Share your event date, venue, guest estimate, and preferred print format.',
  },
  {
    step: '02',
    title: 'Availability Check',
    description: 'We check whether our studio team is open on your date in Cebu.',
  },
  {
    step: '03',
    title: 'Rate Card & Review',
    description: 'We send your applicable rate card or custom quote within 24 hours.',
  },
  {
    step: '04',
    title: 'Review Details',
    description: 'Confirm your inclusions, print format, and custom strip design elements.',
  },
  {
    step: '05',
    title: 'Direct Confirmation',
    description: 'Booking is finalized manually with our team—never automatically online.',
  },
] as const;

const GUEST_PRESETS = [50, 100, 150, 250, 400] as const;

const labelClassName =
  'mb-2 block font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink';

const fieldBaseClassName =
  'w-full rounded-xs border border-border-input bg-ivory px-4 font-sans text-base text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold-ink';

const errorTextClassName = 'mt-1.5 font-sans text-xs text-error-light';

export function BookPage() {
  const prefersReducedMotion = useReducedMotion();
  const [searchParams] = useSearchParams();
  const {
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
  } = useBookingForm();
  const {
    register,
    setValue,
    watch,
    formState: { errors, submitCount },
  } = form;

  const confirmationRef = useRef<HTMLDivElement>(null);
  const errorAlertRef = useRef<HTMLDivElement>(null);
  const needsConfirmationFocusRef = useRef(false);

  const isSuccess = Boolean(result?.success);
  const isFailure = Boolean(result && !result.success);
  const isLocalPreview = result?.mode === 'local-preview';
  const contact = getContactInfo();
  const contactEmail = contact.email;
  const contactPhone = contact.phone;
  const todayManila = useMemo(() => getTodayManilaIsoDate(), []);
  const eventDateValue = watch('eventDate') ?? '';
  const eventStartTimeValue = watch('eventStartTime') ?? '';
  const sessionHoursValue = Number(watch('sessionHours') ?? STANDARD_SESSION_HOURS) || STANDARD_SESSION_HOURS;
  const sessionDurationMinutes = sessionHoursValue * 60;
  const preferredServiceValue = watch('preferredService') ?? '';
  const additionalRequirementsValue = watch('additionalRequirements') ?? '';
  const expectedGuestsValue = watch('expectedGuests');
  const errorCount = Object.keys(errors).length;
  const showErrorSummary = submitCount > 0 && errorCount > 0;

  const liveEstimate = useMemo(
    () =>
      calculatePackageEstimate({
        sessionHours: sessionHoursValue,
        discount: discountOption,
        printFormat: mapPreferredServiceToFormatId(preferredServiceValue),
      }),
    [sessionHoursValue, discountOption, preferredServiceValue],
  );

  const [calendarDays, setCalendarDays] = useState<Record<string, CalendarDaySummary>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleDaysLoaded = useCallback(
    (range: { from: string; to: string }, days: Record<string, CalendarDaySummary>) => {
      setCalendarDays((prev) => {
        const next: Record<string, CalendarDaySummary> = {};
        for (const [dateKey, value] of Object.entries(prev)) {
          if (dateKey < range.from || dateKey > range.to) {
            next[dateKey] = value;
          }
        }
        return { ...next, ...days };
      });
    },
    [],
  );

  const selectedDateSummary = useMemo(
    () => (eventDateValue ? calendarDays[eventDateValue] : undefined),
    [calendarDays, eventDateValue],
  );

  // Auto-clear a previously selected start time if the user changes date or duration into a conflict.
  useEffect(() => {
    if (!eventStartTimeValue) return;
    const conflicts = isStartTimeConflicting(
      eventStartTimeValue,
      selectedDateSummary,
      sessionDurationMinutes,
      {
        isoDate: eventDateValue,
        todayManilaIso: todayManila,
      },
    );
    if (conflicts) {
      setValue('eventStartTime', '', { shouldValidate: true, shouldDirty: true });
    }
  }, [
    eventDateValue,
    eventStartTimeValue,
    selectedDateSummary,
    sessionDurationMinutes,
    todayManila,
    setValue,
  ]);

  const handleCalendarSelectDate = useCallback(
    (isoDate: string) => {
      setValue('eventDate', isoDate, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const handleCalendarSelectStartTime = useCallback(
    (hhmm: string) => {
      setValue('eventStartTime', hhmm, { shouldValidate: true, shouldDirty: true });
    },
    [setValue],
  );

  const handleCopySummary = useCallback(async () => {
    if (!submittedInquiry) return;
    const text = buildInquiryShareText(submittedInquiry, result?.referenceId);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  }, [submittedInquiry, result?.referenceId]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Check Availability — Empress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Optional query prefills from ServicesPage / PortfolioPage / SoftCopyCard
  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (
      typeParam &&
      (BOOKING_EVENT_TYPES as readonly string[]).includes(typeParam)
    ) {
      setValue('eventType', typeParam as BookingEventType, {
        shouldValidate: false,
      });
    }

    const serviceParam = searchParams.get('service');
    if (
      serviceParam &&
      (PREFERRED_SERVICE_OPTIONS as readonly string[]).includes(serviceParam)
    ) {
      setValue('preferredService', serviceParam, {
        shouldValidate: false,
      });
    }

    const dateParam = searchParams.get('date');
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && dateParam >= todayManila) {
      setValue('eventDate', dateParam, { shouldValidate: false });
    }

    const hoursParam = Number(searchParams.get('hours'));
    if (Number.isInteger(hoursParam) && hoursParam >= 5 && hoursParam <= 10) {
      setValue('sessionHours', hoursParam, { shouldValidate: false });
    }

    const discountParam = parseDiscountParam(searchParams.get('discount'));
    if (discountParam !== 'none') {
      setDiscountOption(discountParam);
    }

    const refParam = searchParams.get('ref')?.trim();
    if (refParam && !additionalRequirementsValue) {
      setValue('additionalRequirements', `Layout inspiration: ${refParam.slice(0, 140)}`, {
        shouldValidate: false,
      });
    }
    // Only apply URL prefills once per query string change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setValue, setDiscountOption, todayManila]);

  useEffect(() => {
    if (isSuccess) {
      needsConfirmationFocusRef.current = true;
    } else {
      needsConfirmationFocusRef.current = false;
    }
  }, [isSuccess]);

  useEffect(() => {
    if (!isFailure || !errorAlertRef.current) return;
    if (!result?.fieldErrors) {
      errorAlertRef.current.focus({ preventScroll: true });
    }
    if (typeof errorAlertRef.current.scrollIntoView === 'function') {
      errorAlertRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'instant' : 'smooth',
        block: 'nearest',
      });
    }
  }, [isFailure, result, prefersReducedMotion]);

  const setConfirmationNode = (node: HTMLDivElement | null) => {
    confirmationRef.current = node;
    if (node && needsConfirmationFocusRef.current) {
      needsConfirmationFocusRef.current = false;
      node.focus({ preventScroll: true });
      if (typeof node.scrollIntoView === 'function') {
        node.scrollIntoView({
          behavior: prefersReducedMotion ? 'instant' : 'smooth',
          block: 'center',
        });
      }
    }
  };

  return (
    <>
      {/* Editorial dark header */}
      <section
        data-surface="dark"
        className="section-py-sm border-b border-border-dark-gold bg-navy text-ink-on-dark"
      >
        <Container size="wide">
          <p className="eyebrow-rule font-sans text-eyebrow font-medium uppercase text-gold">
            Event Inquiry
          </p>
          <h1 className="mt-4 font-serif text-h1 font-normal text-ink-on-dark">
            Check Date Availability
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            Check date availability online or message our studio directly. No
            payment is collected online, submitting an inquiry does not
            automatically reserve your date, and we reply personally within 24 hours.
          </p>
        </Container>
      </section>

      {/* Main two-column editorial inquiry layout — form FIRST on mobile */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="wide">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left sidebar on desktop, BELOW form on mobile */}
            <aside className="order-2 lg:order-1 lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--navbar-height)+2rem)]">
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  How Booking Works
                </p>
                <h2 className="mt-3 font-serif text-h3 font-normal text-ink">
                  Simple, personal review.
                </h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                  Every inquiry receives a personal reply within 24 hours with
                  availability and package rates tailored to your venue.
                </p>

                <ol className="mt-8 border-t border-border-light-strong">
                  {WORKFLOW_STEPS.map((item) => (
                    <li
                      key={item.step}
                      className="flex gap-4 border-b border-border-light py-5"
                    >
                      <span className="editorial-nums shrink-0 pt-0.5 font-sans text-xs font-medium tracking-[0.16em] text-gold-ink">
                        {item.step}
                      </span>
                      <div>
                        <p className="font-serif text-xl font-normal text-ink">
                          {item.title}
                        </p>
                        <p className="mt-1 font-sans text-xs leading-relaxed text-ink-muted">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <BookingEstimateCard
                  sessionHours={sessionHoursValue}
                  discount={discountOption}
                  preferredService={preferredServiceValue}
                />

                <div className="mt-4 rounded-xs border border-border-light bg-ivory-alt px-4 py-3.5 font-sans text-xs leading-relaxed text-ink-secondary">
                  <p>
                    Need deposit, out-of-town transport, ingress, or layout-deadline details?
                  </p>
                  <Link
                    to="/services#faq"
                    className="mt-1.5 inline-flex min-h-11 items-center gap-1 font-medium text-navy underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink sm:min-h-0"
                  >
                    Read the full FAQ
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-8 border-t border-border-light-strong pt-6">
                  <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                    Direct Channels
                  </p>
                  <ul className="mt-4 flex flex-col gap-1 font-sans text-sm">
                    <li>
                      <a
                        href={contact.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                      >
                        Facebook ({OFFICIAL_CONTACT.facebookHandle})
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={contact.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                      >
                        Instagram: {OFFICIAL_CONTACT.instagramHandle}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={contact.tiktokUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                      >
                        TikTok: {OFFICIAL_CONTACT.tiktokHandle}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </a>
                    </li>
                    <li>
                      <a
                        href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                        className="editorial-nums inline-flex min-h-11 items-center gap-1.5 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                        {contactPhone}
                      </a>
                    </li>
                    {contactEmail ? (
                      <li>
                        <a
                          href={`mailto:${contactEmail}`}
                          className="inline-flex min-h-11 items-center gap-1.5 break-all text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0 text-gold-ink" strokeWidth={1.5} aria-hidden="true" />
                          {contactEmail}
                        </a>
                      </li>
                    ) : null}
                  </ul>
                </div>

                <p className="mt-6 font-sans text-xs leading-relaxed text-ink-muted">
                  Serving events across {OFFICIAL_CONTACT.location}.
                </p>
              </div>
            </aside>

            {/* Primary column: 1-tap social fast-lane + form / confirmation card */}
            <div className="order-1 lg:order-2 lg:col-span-8">
              {/* Mobile 5-step process overview (visible BEFORE the form on mobile) */}
              <div className="mb-6 rounded-xs border border-border-light bg-ivory-alt p-5 lg:hidden">
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  5-Step Inquiry Process
                </p>
                <ol className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {WORKFLOW_STEPS.map((item) => (
                    <li key={item.step} className="flex items-baseline gap-2.5 font-sans text-xs">
                      <span className="editorial-nums shrink-0 font-medium text-gold-ink">
                        {item.step}
                      </span>
                      <span className="text-ink-secondary">{item.title}</span>
                    </li>
                  ))}
                </ol>
                <p className="editorial-nums mt-3 border-t border-border-light pt-3 font-sans text-xs text-ink-secondary">
                  <strong className="font-medium text-ink">Rate:</strong> ₱4,000 for 5 hrs (+₱500/hr ext.) &middot; ₱500 off for students or ₱3,500 with crew meals (3&ndash;5 personnel).
                </p>
                <p className="mt-1.5 font-sans text-xs text-ink-muted">
                  Submitting an inquiry does not automatically confirm or hold your event date.
                </p>
              </div>

              {/* Top 1-tap Social DM Fast-Lane */}
              <div className="no-print mb-6 rounded-xs border border-border-light-strong bg-ivory-alt p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-gold-ink">
                      Prefer Instant Chat?
                    </p>
                    <p className="mt-1 font-sans text-sm text-ink-secondary">
                      Message us directly to check your date — include your event date, venue, event type, and estimated guests for the fastest quote.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={contact.messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="empress-press inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-navy bg-navy px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-ivory no-underline hover:bg-navy-elevated"
                    >
                      Messenger
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    <a
                      href={contact.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="empress-press inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:border-navy"
                    >
                      Facebook
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    <a
                      href={contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="empress-press inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:border-navy"
                    >
                      Instagram
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              {!isSuccess ? (
                <AvailabilityCalendar
                  selectedDate={eventDateValue}
                  selectedStartTime={eventStartTimeValue}
                  sessionHours={sessionHoursValue}
                  onSelectDate={handleCalendarSelectDate}
                  onSelectStartTime={handleCalendarSelectStartTime}
                  onDaysLoaded={handleDaysLoaded}
                  disabled={isSubmitting}
                />
              ) : null}

              <AnimatePresence mode="wait" initial={false}>
                {isSuccess && result ? (
                  <motion.div
                    key="booking-confirmation"
                    ref={setConfirmationNode}
                    tabIndex={-1}
                    role="status"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: 'translate3d(0px, 12px, 0px) scale(0.985)' }
                    }
                    animate={{
                      opacity: 1,
                      transform: 'translate3d(0px, 0px, 0px) scale(1)',
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.16 : 0.26, ease: EASE_OUT }}
                    className={cn(
                      'rounded-xs border border-border-light border-l-2 bg-ivory-alt p-8 focus:outline-none sm:p-10',
                      isLocalPreview
                        ? 'border-l-warning-light'
                        : 'border-l-success-light',
                    )}
                  >
                    <div className="flex items-start gap-3.5">
                      {isLocalPreview ? (
                        <Info
                          className="mt-0.5 h-6 w-6 shrink-0 text-warning-light"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="mt-0.5 h-6 w-6 shrink-0 text-success-light"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'font-sans text-eyebrow font-medium uppercase',
                            isLocalPreview
                              ? 'text-warning-light'
                              : 'text-success-light',
                          )}
                        >
                          {isLocalPreview
                            ? 'Preview Mode Submission'
                            : 'Inquiry Received'}
                        </p>
                        <h2 className="mt-2 font-serif text-h2 font-normal text-ink">
                          {isLocalPreview
                            ? 'Inquiry recorded locally.'
                            : 'Thank you for reaching out.'}
                        </h2>
                        <p className="mt-3 max-w-[56ch] font-sans text-sm leading-relaxed text-ink-secondary">
                          {result.message}
                        </p>

                        {result.referenceId ? (
                          <div className="mt-6 inline-flex flex-col rounded-xs border border-border-light bg-ivory px-5 py-3">
                            <span className="font-sans text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
                              Reference ID
                            </span>
                            <span className="editorial-nums mt-1 font-sans text-base font-medium tracking-[0.06em] text-navy">
                              {result.referenceId}
                            </span>
                          </div>
                        ) : null}

                        <div className="mt-5 rounded-xs border border-border-light-strong border-l-2 border-l-gold-ink bg-ivory px-4 py-3 font-sans text-xs leading-relaxed text-ink-secondary">
                          <strong className="font-medium text-ink">
                            Important:
                          </strong>{' '}
                          Submitting an inquiry does not automatically reserve or
                          confirm your date. Your booking is only finalized after
                          our team verifies availability and confirms directly
                          with you.
                        </div>

                        {submittedInquiry ? (
                          <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xs border border-border-light bg-ivory p-4 font-sans text-xs sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Date</dt>
                              <dd className="editorial-nums mt-0.5 text-sm text-ink">
                                {formatLongDateManila(submittedInquiry.eventDate)} ({submittedInquiry.eventDate})
                              </dd>
                            </div>
                            {submittedInquiry.eventStartTime ? (
                              <div>
                                <dt className="uppercase tracking-[0.12em] text-ink-muted">Preferred Time</dt>
                                <dd className="editorial-nums mt-0.5 text-sm text-ink">
                                  {formatSessionRange(
                                    submittedInquiry.eventStartTime,
                                    (submittedInquiry.sessionHours ?? STANDARD_SESSION_HOURS) * 60,
                                  )}{' '}
                                  PHT
                                </dd>
                              </div>
                            ) : null}
                            {submittedInquiry.sessionHours && submittedInquiry.sessionHours > STANDARD_SESSION_HOURS ? (
                              <div>
                                <dt className="uppercase tracking-[0.12em] text-ink-muted">Session Duration</dt>
                                <dd className="editorial-nums mt-0.5 text-sm text-ink">
                                  {submittedInquiry.sessionHours} hours
                                </dd>
                              </div>
                            ) : null}
                            <div>
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Event Type</dt>
                              <dd className="mt-0.5 text-sm text-ink">{submittedInquiry.eventType}</dd>
                            </div>
                            <div>
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Venue / City</dt>
                              <dd className="mt-0.5 text-sm text-ink">{submittedInquiry.eventLocation}</dd>
                            </div>
                            <div>
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Estimated Guests</dt>
                              <dd className="editorial-nums mt-0.5 text-sm text-ink">{submittedInquiry.expectedGuests}</dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Preferred Format</dt>
                              <dd className="mt-0.5 text-sm text-ink">{submittedInquiry.preferredService}</dd>
                            </div>
                            {submittedInquiry.eventName ? (
                              <div className="sm:col-span-2">
                                <dt className="uppercase tracking-[0.12em] text-ink-muted">Event Title / Theme</dt>
                                <dd className="mt-0.5 text-sm text-ink">{submittedInquiry.eventName}</dd>
                              </div>
                            ) : null}
                            <div className="sm:col-span-2">
                              <dt className="uppercase tracking-[0.12em] text-ink-muted">Your Contact</dt>
                              <dd className="mt-0.5 break-all text-sm text-ink">{submittedInquiry.contactInfo}</dd>
                            </div>
                            {submittedInquiry.additionalRequirements ? (
                              <div className="sm:col-span-2">
                                <dt className="uppercase tracking-[0.12em] text-ink-muted">Notes</dt>
                                <dd className="mt-0.5 whitespace-pre-wrap text-sm text-ink">
                                  {submittedInquiry.additionalRequirements}
                                </dd>
                              </div>
                            ) : null}
                          </dl>
                        ) : null}

                        {submittedInquiry ? (
                          <div className="no-print mt-5 flex flex-wrap gap-2.5">
                            <button
                              type="button"
                              onClick={handleCopySummary}
                              className="empress-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-navy bg-navy px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-ivory hover:bg-navy-elevated"
                            >
                              {copiedSummary ? (
                                <>
                                  <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                                  Copied Summary
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                  Copy Reference &amp; Summary
                                </>
                              )}
                            </button>
                            <a
                              href={contact.messengerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="empress-press inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:border-navy"
                            >
                              Message on Messenger
                              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            </a>
                            <a
                              href={buildCustomerCalendarReminderUrl(submittedInquiry, result.referenceId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="empress-press inline-flex min-h-11 items-center gap-1.5 rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy no-underline hover:border-navy"
                            >
                              <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                              Save Tentative Reminder
                            </a>
                            <button
                              type="button"
                              onClick={() => window.print()}
                              className="empress-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy hover:border-navy"
                            >
                              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                              Print / Save PDF
                            </button>
                          </div>
                        ) : null}
                        <p className="sr-only" aria-live="polite">
                          {copiedSummary ? 'Inquiry reference and summary copied to clipboard.' : ''}
                        </p>

                        {isLocalPreview ? (
                          <p className="mt-5 font-sans text-xs leading-relaxed text-warning-light">
                            Note: Backend credentials are not connected in this
                            environment. No live booking record was saved and no
                            email was sent.
                          </p>
                        ) : (
                          <div className="mt-5 space-y-2 font-sans text-xs leading-relaxed text-ink-muted">
                            <p>
                              We review inquiries manually and will follow up
                              within 24 hours using the contact details you provided.
                            </p>
                            <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                              {contactEmail ? (
                                <a
                                  href={`mailto:${contactEmail}`}
                                  className="inline-flex min-h-11 items-center break-all text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                                >
                                  {contactEmail}
                                </a>
                              ) : null}
                              {contactPhone ? (
                                <a
                                  href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                                  className="editorial-nums inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                                >
                                  {contactPhone}
                                </a>
                              ) : null}
                              <a
                                href={contact.facebookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                              >
                                Facebook ({OFFICIAL_CONTACT.facebookHandle})
                              </a>
                              <a
                                href={contact.instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                              >
                                Instagram ({OFFICIAL_CONTACT.instagramHandle})
                              </a>
                              <a
                                href={contact.tiktokUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                              >
                                TikTok ({OFFICIAL_CONTACT.tiktokHandle})
                              </a>
                            </p>
                          </div>
                        )}

                        <div className="no-print mt-8 flex flex-wrap gap-3.5">
                          <Button
                            type="button"
                            variant="outline-dark"
                            size="md"
                            onClick={resetInquiry}
                          >
                            Submit Another Inquiry
                          </Button>
                          <Button to="/portfolio" variant="ghost" size="md">
                            View Portfolio
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="booking-form"
                    initial={false}
                    exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.1 : 0.16, ease: EASE_OUT } }}
                    onSubmit={onSubmit}
                    noValidate
                    aria-busy={isSubmitting || undefined}
                    className="rounded-xs border border-border-light bg-ivory-alt p-6 sm:p-9 lg:p-10"
                  >
                    {/* Accessible summary announcement for validation errors */}
                    <div
                      aria-live="polite"
                      aria-atomic="true"
                      className={
                        showErrorSummary
                          ? 'mb-6 rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory px-4 py-3 font-sans text-xs text-error-light'
                          : 'sr-only'
                      }
                    >
                      {showErrorSummary
                        ? `Please review ${errorCount} ${
                            errorCount === 1 ? 'field' : 'fields'
                          } highlighted below before submitting.`
                        : ''}
                    </div>

                    {/* Non-success submission error banner */}
                    {result && !result.success ? (
                      <div
                        ref={errorAlertRef}
                        tabIndex={-1}
                        role="alert"
                        className="mb-8 flex flex-col gap-3 rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory p-4 focus:outline-none sm:flex-row sm:items-start"
                      >
                        <AlertCircle
                          className="mt-0.5 h-5 w-5 shrink-0 text-error-light"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <div className="flex-1">
                          <p className="font-sans text-sm font-medium text-error-light">
                            We couldn&rsquo;t submit your inquiry.
                          </p>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-ink-secondary">
                            {result.message}
                          </p>
                          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-ink-muted">
                            <span>Or reach us directly:</span>
                            <a
                              href={contact.facebookUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                            >
                              Facebook ({OFFICIAL_CONTACT.facebookHandle})
                            </a>
                            <a
                              href={contact.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                            >
                              Instagram ({OFFICIAL_CONTACT.instagramHandle})
                            </a>
                            <a
                              href={`tel:${contactPhone.replace(/[^\d+]/g, '')}`}
                              className="editorial-nums inline-flex min-h-11 items-center text-navy underline underline-offset-4 hover:text-gold-ink sm:min-h-0"
                            >
                              {contactPhone}
                            </a>
                          </p>
                        </div>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="empress-press inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 self-start rounded-xs px-3 py-2 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy hover:underline sm:min-h-0 sm:px-2 sm:py-1"
                        >
                          <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          Retry
                        </button>
                      </div>
                    ) : null}

                    {/* Hidden honeypot field to deter automated spam */}
                    <div aria-hidden="true" className="sr-only">
                      <label htmlFor="empress-website">Leave this field empty</label>
                      <input
                        id="empress-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(event) => setHoneypot(event.target.value)}
                      />
                    </div>

                    <fieldset disabled={isSubmitting} className="min-w-0 border-0 p-0">
                    <div className="mb-5 border-b border-border-light pb-2.5">
                      <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                        01 &middot; Contact Details
                      </p>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2">
                      {/* 1. Client Name */}
                      <div>
                        <label htmlFor="clientName" className={labelClassName}>
                          Full Name{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <input
                          id="clientName"
                          type="text"
                          autoComplete="name"
                          maxLength={120}
                          placeholder="Your full name"
                          aria-required="true"
                          aria-invalid={Boolean(errors.clientName)}
                          aria-describedby={errors.clientName ? 'clientName-error' : undefined}
                          className={cn(
                            fieldBaseClassName,
                            'h-12',
                            errors.clientName && 'border-error-light',
                          )}
                          {...register('clientName')}
                        />
                        {errors.clientName ? (
                          <p id="clientName-error" className={errorTextClassName}>
                            {errors.clientName.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 2. Contact Info */}
                      <div>
                        <label htmlFor="contactInfo" className={labelClassName}>
                          Email, Phone, or Handle{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <input
                          id="contactInfo"
                          type="text"
                          autoComplete="email"
                          maxLength={200}
                          autoCapitalize="none"
                          spellCheck={false}
                          placeholder="Email, mobile, or @handle"
                          aria-required="true"
                          aria-invalid={Boolean(errors.contactInfo)}
                          aria-describedby={errors.contactInfo ? 'contactInfo-error' : undefined}
                          className={cn(
                            fieldBaseClassName,
                            'h-12',
                            errors.contactInfo && 'border-error-light',
                          )}
                          {...register('contactInfo')}
                        />
                        {errors.contactInfo ? (
                          <p id="contactInfo-error" className={errorTextClassName}>
                            {errors.contactInfo.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="border-b border-border-light pb-2.5 pt-2 sm:col-span-2">
                        <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                          02 &middot; Event Details
                        </p>
                      </div>

                      {/* 3. Event Date */}
                      <div>
                        <label htmlFor="eventDate" className={labelClassName}>
                          Event Date{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <input
                          id="eventDate"
                          type="date"
                          min={todayManila}
                          aria-required="true"
                          aria-invalid={Boolean(errors.eventDate)}
                          aria-describedby={
                            errors.eventDate
                              ? 'eventDate-error'
                              : selectedDateSummary?.status === 'booked' ||
                                  selectedDateSummary?.status === 'limited'
                                ? 'eventDate-availability-note'
                                : undefined
                          }
                          className={cn(
                            fieldBaseClassName,
                            'editorial-nums h-12',
                            errors.eventDate && 'border-error-light',
                            !errors.eventDate &&
                              selectedDateSummary?.status === 'booked' &&
                              'border-error-light',
                          )}
                          {...register('eventDate')}
                        />
                        {errors.eventDate ? (
                          <p id="eventDate-error" className={errorTextClassName}>
                            {errors.eventDate.message}
                          </p>
                        ) : selectedDateSummary?.status === 'booked' ? (
                          <p
                            id="eventDate-availability-note"
                            role="status"
                            className="mt-1.5 font-sans text-xs leading-relaxed text-error-light"
                          >
                            Heads up: this date is currently marked <strong>Fully Booked</strong> on our calendar. Pick another date or submit anyway to ask about waitlist openings.
                          </p>
                        ) : selectedDateSummary?.status === 'limited' ? (
                          <p
                            id="eventDate-availability-note"
                            role="status"
                            className="mt-1.5 font-sans text-xs leading-relaxed text-warning-light"
                          >
                            Limited availability: only <strong>1 slot left</strong> on this date. Unavailable times are disabled beside it.
                          </p>
                        ) : null}
                      </div>

                      {/* 3b. Optional Preferred Start Time */}
                      <div>
                        <label htmlFor="eventStartTime" className={labelClassName}>
                          Preferred Start Time{' '}
                          <span className="font-normal normal-case tracking-normal text-ink-muted">
                            (optional)
                          </span>
                        </label>
                        <div className="relative">
                          <select
                            id="eventStartTime"
                            aria-invalid={Boolean(errors.eventStartTime)}
                            aria-describedby={
                              errors.eventStartTime
                                ? 'eventStartTime-error eventStartTime-hint'
                                : 'eventStartTime-hint'
                            }
                            className={cn(
                              fieldBaseClassName,
                              'editorial-nums h-12 appearance-none pr-10',
                              errors.eventStartTime && 'border-error-light',
                            )}
                            {...register('eventStartTime')}
                          >
                            <option value="">Flexible / To be confirmed</option>
                            {TIME_SLOT_OPTIONS.map((slot) => {
                              const conflict = isStartTimeConflicting(
                                slot,
                                selectedDateSummary,
                                sessionDurationMinutes,
                                {
                                  isoDate: eventDateValue,
                                  todayManilaIso: todayManila,
                                },
                              );
                              return (
                                <option key={slot} value={slot} disabled={conflict}>
                                  {formatSessionRange(slot, sessionDurationMinutes)}
                                  {conflict ? ' (Unavailable)' : ''}
                                </option>
                              );
                            })}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </div>
                        <p
                          id="eventStartTime-hint"
                          className="mt-1.5 font-sans text-xs text-ink-muted"
                        >
                          {sessionHoursValue}-hour session (Philippine Time, UTC+8).
                        </p>
                        {errors.eventStartTime ? (
                          <p id="eventStartTime-error" className={errorTextClassName}>
                            {errors.eventStartTime.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 3c. Session Duration */}
                      <div className="sm:col-span-2">
                        <label htmlFor="sessionHours" className={labelClassName}>
                          Session Duration{' '}
                          <span className="font-normal normal-case tracking-normal text-ink-muted">
                            (extended hours +₱500/hr)
                          </span>
                        </label>
                        <div className="relative">
                          <select
                            id="sessionHours"
                            aria-invalid={Boolean(errors.sessionHours)}
                            aria-describedby="sessionHours-hint"
                            className={cn(
                              fieldBaseClassName,
                              'editorial-nums h-12 appearance-none pr-10',
                              errors.sessionHours && 'border-error-light',
                            )}
                            {...register('sessionHours', { valueAsNumber: true })}
                          >
                            {SESSION_DURATION_OPTIONS.map((opt) => (
                              <option key={opt.hours} value={opt.hours}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </div>
                        <p
                          id="sessionHours-hint"
                          className="mt-1.5 font-sans text-xs text-ink-muted"
                        >
                          Time conflicts on the calendar above automatically adjust to match your selected duration.
                        </p>
                      </div>

                      {/* 4. Event Type */}
                      <div>
                        <label htmlFor="eventType" className={labelClassName}>
                          Event Type{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <div className="relative">
                          <select
                            id="eventType"
                            defaultValue=""
                            aria-required="true"
                            aria-invalid={Boolean(errors.eventType)}
                            aria-describedby={errors.eventType ? 'eventType-error' : undefined}
                            className={cn(
                              fieldBaseClassName,
                              'h-12 appearance-none pr-10',
                              errors.eventType && 'border-error-light',
                            )}
                            {...register('eventType')}
                          >
                            <option value="" disabled>
                              Select event type
                            </option>
                            {BOOKING_EVENT_TYPES.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </div>
                        {errors.eventType ? (
                          <p id="eventType-error" className={errorTextClassName}>
                            {errors.eventType.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 5. Event Location */}
                      <div>
                        <label htmlFor="eventLocation" className={labelClassName}>
                          Venue / City in Cebu{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <input
                          id="eventLocation"
                          type="text"
                          maxLength={240}
                          placeholder="Venue name, city, or TBD"
                          aria-required="true"
                          aria-invalid={Boolean(errors.eventLocation)}
                          aria-describedby={
                            errors.eventLocation ? 'eventLocation-error' : undefined
                          }
                          className={cn(
                            fieldBaseClassName,
                            'h-12',
                            errors.eventLocation && 'border-error-light',
                          )}
                          {...register('eventLocation')}
                        />
                        {errors.eventLocation ? (
                          <p id="eventLocation-error" className={errorTextClassName}>
                            {errors.eventLocation.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 6. Expected Guests with 1-tap quick pills */}
                      <div className="sm:col-span-2">
                        <label htmlFor="expectedGuests" className={labelClassName}>
                          Expected Guests{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <input
                          id="expectedGuests"
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={5000}
                          step={1}
                          placeholder="Estimated headcount"
                          aria-required="true"
                          aria-invalid={Boolean(errors.expectedGuests)}
                          aria-describedby={
                            errors.expectedGuests ? 'expectedGuests-error' : undefined
                          }
                          className={cn(
                            fieldBaseClassName,
                            'editorial-nums h-12',
                            errors.expectedGuests && 'border-error-light',
                          )}
                          {...register('expectedGuests', { valueAsNumber: true })}
                        />
                        <div
                          role="group"
                          aria-label="Quick estimated guest counts"
                          className="mt-2 flex flex-wrap gap-1.5"
                        >
                          {GUEST_PRESETS.map((count) => {
                            const active = Number(expectedGuestsValue) === count;
                            return (
                              <button
                                key={count}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                  setValue('expectedGuests', count, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                  })
                                }
                                className={cn(
                                  'empress-press editorial-nums min-h-9 cursor-pointer rounded-xs border px-2.5 font-sans text-xs font-medium',
                                  active
                                    ? 'border-navy bg-navy text-ivory'
                                    : 'border-border-light-strong bg-ivory text-ink-secondary hover:border-navy hover:text-navy',
                                )}
                              >
                                {count}
                              </button>
                            );
                          })}
                        </div>
                        {errors.expectedGuests ? (
                          <p id="expectedGuests-error" className={errorTextClassName}>
                            {errors.expectedGuests.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="border-b border-border-light pb-2.5 pt-2 sm:col-span-2">
                        <p className="editorial-nums font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
                          03 &middot; Print Preferences &amp; Notes
                        </p>
                      </div>

                      {/* 7. Preferred Print Format */}
                      <div className="sm:col-span-2">
                        <label htmlFor="preferredService" className={labelClassName}>
                          Preferred Print Format{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>
                        </label>
                        <div className="relative">
                          <select
                            id="preferredService"
                            defaultValue=""
                            aria-required="true"
                            aria-invalid={Boolean(errors.preferredService)}
                            aria-describedby={
                              errors.preferredService
                                ? 'preferredService-error preferredService-hint'
                                : 'preferredService-hint'
                            }
                            className={cn(
                              fieldBaseClassName,
                              'h-12 appearance-none pr-10',
                              errors.preferredService && 'border-error-light',
                            )}
                            {...register('preferredService')}
                          >
                            <option value="" disabled>
                              Select preferred print format
                            </option>
                            {PREFERRED_SERVICE_OPTIONS.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </div>
                        <p
                          id="preferredService-hint"
                          className="mt-1.5 font-sans text-xs text-ink-muted"
                        >
                          Custom strip design, layout revisions, and QR timelapse &amp; soft copies are included in every booking.
                        </p>
                        {errors.preferredService ? (
                          <p id="preferredService-error" className={errorTextClassName}>
                            {errors.preferredService.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 7b. Preferential Rate (Mutually Exclusive) */}
                      <div className="sm:col-span-2">
                        <fieldset className="border-0 p-0">
                          <legend className={labelClassName}>
                            Preferential Rate{' '}
                            <span className="font-normal normal-case tracking-normal text-ink-muted">
                              (optional &mdash; choose one)
                            </span>
                          </legend>
                          <div className="grid gap-2.5 sm:grid-cols-3">
                            {DISCOUNT_OPTIONS.map((option) => {
                              const checked = discountOption === option.id;
                              const inputId = `booking-discount-${option.id}`;
                              const cardLabel =
                                option.id === 'none'
                                  ? 'Standard Rate'
                                  : option.id === 'student'
                                    ? 'Student Discount (−₱500)'
                                    : 'Crew Meal Option (−₱500 · 3–5 crew)';
                              return (
                                <label
                                  key={option.id}
                                  htmlFor={inputId}
                                  className="relative block cursor-pointer"
                                >
                                  <input
                                    id={inputId}
                                    type="radio"
                                    name="booking-discount"
                                    value={option.id}
                                    checked={checked}
                                    onChange={() => setDiscountOption(option.id)}
                                    className="peer sr-only"
                                  />
                                  <span
                                    className={cn(
                                      'flex min-h-11 flex-col justify-center rounded-xs border px-3.5 py-2.5 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-ink',
                                      checked
                                        ? 'border-navy bg-ivory ring-1 ring-inset ring-navy'
                                        : 'border-border-light-strong bg-ivory hover:border-navy',
                                    )}
                                  >
                                    <span className="editorial-nums font-sans text-xs font-medium text-ink">
                                      {cardLabel}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          <p className="mt-1.5 font-sans text-xs text-ink-muted">
                            Student discount and crew-meal option do not stack (₱3,500 base floor for 5 hours).
                          </p>
                        </fieldset>

                        <div
                          aria-live="polite"
                          aria-atomic="true"
                          className="mt-4 flex flex-col gap-1 rounded-xs border border-border-light-strong border-l-2 border-l-gold-ink bg-ivory px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                        >
                          <p className="editorial-nums font-sans text-sm font-medium text-ink">
                            Estimated Total: {formatPhp(liveEstimate.estimatedTotalPhp)}
                          </p>
                          <p className="editorial-nums font-sans text-xs text-ink-secondary">
                            {liveEstimate.sessionHours} hrs
                            {liveEstimate.discountPhp > 0
                              ? ` · ${liveEstimate.discountLabel} (−${formatPhp(liveEstimate.discountPhp)})`
                              : ''}
                            {liveEstimate.requiresCustomFormatQuote
                              ? ' · Custom format quoted on inquiry'
                              : ''}
                          </p>
                        </div>
                      </div>

                      {/* 8. Optional Event Title / Theme */}
                      <div className="sm:col-span-2">
                        <label htmlFor="eventName" className={labelClassName}>
                          Event Title / Theme{' '}
                          <span className="font-normal normal-case tracking-normal text-ink-muted">
                            (optional)
                          </span>
                        </label>
                        <input
                          id="eventName"
                          type="text"
                          maxLength={160}
                          placeholder="e.g., Shanen Turns 18, Annual Summit"
                          aria-invalid={Boolean(errors.eventName)}
                          aria-describedby={errors.eventName ? 'eventName-error' : undefined}
                          className={cn(
                            fieldBaseClassName,
                            'h-12',
                            errors.eventName && 'border-error-light',
                          )}
                          {...register('eventName')}
                        />
                        {errors.eventName ? (
                          <p id="eventName-error" className={errorTextClassName}>
                            {errors.eventName.message}
                          </p>
                        ) : null}
                      </div>

                      {/* 9. Additional Requirements */}
                      <div className="sm:col-span-2">
                        <label htmlFor="additionalRequirements" className={labelClassName}>
                          Additional Notes{' '}
                          <span className="font-normal normal-case tracking-normal text-ink-muted">
                            (optional)
                          </span>
                        </label>
                        <textarea
                          id="additionalRequirements"
                          rows={4}
                          maxLength={1500}
                          placeholder="Student discount, crew meals (3–5 personnel), extended hours (+₱500/hr), strip design elements, or prop requests..."
                          aria-invalid={Boolean(errors.additionalRequirements)}
                          aria-describedby={
                            errors.additionalRequirements
                              ? 'additionalRequirements-error'
                              : 'additionalRequirements-hint'
                          }
                          className={cn(
                            fieldBaseClassName,
                            'resize-y py-3',
                            errors.additionalRequirements && 'border-error-light',
                          )}
                          {...register('additionalRequirements')}
                        />
                        <div className="mt-1.5 flex items-baseline justify-between gap-4">
                          {errors.additionalRequirements ? (
                            <p
                              id="additionalRequirements-error"
                              className="font-sans text-xs text-error-light"
                            >
                              {errors.additionalRequirements.message}
                            </p>
                          ) : (
                            <p
                              id="additionalRequirements-hint"
                              className="font-sans text-xs text-ink-muted"
                            >
                              Maximum 1,500 characters. No online payment required.
                            </p>
                          )}
                          <span
                            aria-hidden="true"
                            className="editorial-nums shrink-0 font-sans text-xs text-ink-muted"
                          >
                            {additionalRequirementsValue.length.toLocaleString('en-US')} / 1,500
                          </span>
                        </div>
                      </div>
                    </div>
                    </fieldset>

                    <div className="mt-8 space-y-4 border-t border-border-light pt-6">
                      <p className="rounded-xs border border-border-light bg-ivory px-4 py-3 font-sans text-xs leading-relaxed text-ink-secondary">
                        <strong className="font-medium text-ink">
                          Inquiry only &mdash; no automatic booking:
                        </strong>{' '}
                        Submitting this form checks availability and starts your
                        quotation. It does not hold or confirm your date until
                        our team confirms directly with you.
                      </p>

                      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                        <p className="font-sans text-xs text-ink-muted">
                          Fields marked{' '}
                          <span aria-hidden="true" className="text-error-light">
                            *
                          </span>{' '}
                          are required &middot; Reply within 24 hours. Your details are used solely to check availability and prepare your quotation.
                        </p>
                        <Button
                          type="submit"
                          variant="primary"
                          size="lg"
                          isLoading={isSubmitting}
                          className="w-full shrink-0 sm:w-auto"
                        >
                          {isSubmitting ? 'Submitting...' : 'Check Availability'}
                        </Button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
