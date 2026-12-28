import { useEffect, useRef } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Info, Phone, RotateCw } from 'lucide-react';
import { getTodayManilaIsoDate, useBookingForm } from '@/hooks/useBookingForm';
import { getContactInfo, OFFICIAL_CONTACT } from '@/config/contact';
import {
  BOOKING_EVENT_TYPES,
  PREFERRED_SERVICE_OPTIONS,
} from '@/types';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { cn } from '@/components/ui/cn';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit Inquiry',
    description: 'Share your event date, venue, guest count, and preferred print format.',
  },
  {
    step: '02',
    title: 'Studio Review',
    description: 'We review your event details and custom frame requirements personally.',
  },
  {
    step: '03',
    title: 'Availability Check',
    description: 'We confirm whether our studio team is open on your date in Cebu.',
  },
  {
    step: '04',
    title: 'Manual Confirmation',
    description: 'Rates, inclusions, and final reservation details are sent directly to you.',
  },
] as const;

const labelClassName =
  'mb-2 block font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink';

const fieldBaseClassName =
  'w-full rounded-xs border border-border-input bg-ivory px-4 font-sans text-base text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold-ink';

const errorTextClassName = 'mt-1.5 font-sans text-xs text-error-light';

export function BookPage() {
  const { form, isSubmitting, result, onSubmit, resetInquiry } = useBookingForm();
  const {
    register,
    watch,
    formState: { errors, submitCount },
  } = form;

  const confirmationRef = useRef<HTMLDivElement>(null);
  const wasSuccessRef = useRef(false);

  const isSuccess = Boolean(result?.success);
  const isLocalPreview = result?.mode === 'local-preview';
  const contact = getContactInfo();
  const contactEmail = contact.email;
  const contactPhone = contact.phone;
  const additionalRequirementsValue = watch('additionalRequirements') ?? '';
  const errorCount = Object.keys(errors).length;
  const showErrorSummary = submitCount > 0 && errorCount > 0;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Book Us — EMPress and Co.';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (isSuccess && !wasSuccessRef.current) {
      const target = confirmationRef.current;
      if (target) {
        target.focus();
        if (typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
    wasSuccessRef.current = isSuccess;
  }, [isSuccess]);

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
            Reserve your <em className="italic">date.</em>
          </h1>
          <p className="mt-4 max-w-[58ch] font-sans text-lead text-ink-on-dark-muted">
            Every booking begins with an inquiry to check availability. No
            payment is collected online, and submissions are reviewed manually.
          </p>
        </Container>
      </section>

      {/* Main two-column editorial inquiry layout */}
      <section className="section-py-md bg-ivory text-ink">
        <Container size="wide">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left column: 4-step inquiry-first workflow */}
            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--navbar-height)+2rem)]">
                <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                  How Booking Works
                </p>
                <h2 className="mt-3 font-serif text-h3 font-normal text-ink">
                  Inquiry-first, never <em className="italic">automated.</em>
                </h2>
                <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
                  Submitting this form does not automatically confirm a booking
                  or charge any fee. Package rates are shared upon review.
                </p>

                <ol className="mt-8 border-t border-border-light-strong">
                  {WORKFLOW_STEPS.map((item) => (
                    <li
                      key={item.step}
                      className="flex gap-4 border-b border-border-light py-5"
                    >
                      <span className="editorial-nums shrink-0 pt-0.5 font-sans text-xs font-medium tracking-[0.18em] text-gold-ink">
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

                <div className="mt-8 border-t border-border-light-strong pt-6">
                  <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
                    Or Book via Social Media
                  </p>
                  <p className="mt-2 font-sans text-xs leading-relaxed text-ink-secondary">
                    Prefer chatting directly? You can also message us on any of
                    our official channels below.
                  </p>
                  <ul className="mt-4 flex flex-col gap-1 font-sans text-sm">
                    <li>
                      <a
                        href={contact.facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 text-navy no-underline underline-offset-4 transition-colors duration-200 hover:text-gold-ink hover:underline sm:min-h-0 sm:py-1"
                      >
                        Facebook: {OFFICIAL_CONTACT.facebookName} ({OFFICIAL_CONTACT.facebookHandle})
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
                  </ul>
                </div>

                <p className="mt-6 font-sans text-xs leading-relaxed text-ink-muted">
                  Serving events across {OFFICIAL_CONTACT.location}.
                </p>
              </div>
            </aside>

            {/* Right column: confirmation card or booking form */}
            <div className="lg:col-span-8">
              {isSuccess && result ? (
                <div
                  ref={confirmationRef}
                  tabIndex={-1}
                  role="status"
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
                          <span className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted">
                            Reference ID
                          </span>
                          <span className="editorial-nums mt-1 font-sans text-base font-medium tracking-[0.06em] text-navy">
                            {result.referenceId}
                          </span>
                        </div>
                      ) : null}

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
                            using the contact details you provided.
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

                      <div className="mt-8 flex flex-wrap gap-3.5">
                        <Button
                          type="button"
                          variant="outline-dark"
                          size="md"
                          onClick={resetInquiry}
                        >
                          Submit Another Inquiry
                        </Button>
                        <Button to="/portfolio" variant="ghost" size="md">
                          Explore Portfolio
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  noValidate
                  aria-busy={isSubmitting || undefined}
                  className="rounded-xs border border-border-light bg-ivory-alt p-6 sm:p-9 lg:p-10"
                >
                  {/* Accessible summary announcement for client/server validation errors */}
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
                      role="alert"
                      className="mb-8 flex items-start gap-3 rounded-xs border border-border-light border-l-2 border-l-error-light bg-ivory p-4"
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
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xs px-3 py-2 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy hover:underline sm:min-h-0 sm:px-2 sm:py-1"
                      >
                        <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  ) : null}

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
                        maxLength={200}
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="Email, mobile number, or Messenger/IG"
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

                    {/* 3. Event Name */}
                    <div>
                      <label htmlFor="eventName" className={labelClassName}>
                        Event Name{' '}
                        <span aria-hidden="true" className="text-error-light">
                          *
                        </span>
                      </label>
                      <input
                        id="eventName"
                        type="text"
                        maxLength={160}
                        placeholder="e.g., 18th Birthday, Annual Summit"
                        aria-required="true"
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

                    {/* 4. Event Type */}
                    <div>
                      <label htmlFor="eventType" className={labelClassName}>
                        Event Type{' '}
                        <span aria-hidden="true" className="text-error-light">
                          *
                        </span>
                      </label>
                      <select
                        id="eventType"
                        defaultValue=""
                        aria-required="true"
                        aria-invalid={Boolean(errors.eventType)}
                        aria-describedby={errors.eventType ? 'eventType-error' : undefined}
                        className={cn(
                          fieldBaseClassName,
                          'h-12 pr-10',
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
                      {errors.eventType ? (
                        <p id="eventType-error" className={errorTextClassName}>
                          {errors.eventType.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 5. Event Date */}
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
                        min={getTodayManilaIsoDate()}
                        aria-required="true"
                        aria-invalid={Boolean(errors.eventDate)}
                        aria-describedby={errors.eventDate ? 'eventDate-error' : undefined}
                        className={cn(
                          fieldBaseClassName,
                          'editorial-nums h-12',
                          errors.eventDate && 'border-error-light',
                        )}
                        {...register('eventDate')}
                      />
                      {errors.eventDate ? (
                        <p id="eventDate-error" className={errorTextClassName}>
                          {errors.eventDate.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 6. Expected Guests */}
                    <div>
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
                      {errors.expectedGuests ? (
                        <p id="expectedGuests-error" className={errorTextClassName}>
                          {errors.expectedGuests.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 7. Event Location */}
                    <div className="sm:col-span-2">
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
                        placeholder="Venue name and barangay or city"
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

                    {/* 8. Preferred Service */}
                    <div className="sm:col-span-2">
                      <label htmlFor="preferredService" className={labelClassName}>
                        Preferred Service{' '}
                        <span aria-hidden="true" className="text-error-light">
                          *
                        </span>
                      </label>
                      <select
                        id="preferredService"
                        defaultValue=""
                        aria-required="true"
                        aria-invalid={Boolean(errors.preferredService)}
                        aria-describedby={
                          errors.preferredService ? 'preferredService-error' : undefined
                        }
                        className={cn(
                          fieldBaseClassName,
                          'h-12 pr-10',
                          errors.preferredService && 'border-error-light',
                        )}
                        {...register('preferredService')}
                      >
                        <option value="" disabled>
                          Select preferred format or option
                        </option>
                        {PREFERRED_SERVICE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.preferredService ? (
                        <p id="preferredService-error" className={errorTextClassName}>
                          {errors.preferredService.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 9. Additional Requirements */}
                    <div className="sm:col-span-2">
                      <label htmlFor="additionalRequirements" className={labelClassName}>
                        Additional Requirements{' '}
                        <span className="font-normal normal-case tracking-normal text-ink-muted">
                          (optional)
                        </span>
                      </label>
                      <textarea
                        id="additionalRequirements"
                        rows={4}
                        maxLength={1500}
                        placeholder="Strip design elements, prop requests (limited availability), custom print format requests, or event hours..."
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
                          className="editorial-nums shrink-0 font-sans text-[11px] text-ink-muted"
                        >
                          {additionalRequirementsValue.length.toLocaleString('en-US')} / 1,500
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border-light pt-6 sm:flex-row sm:items-center">
                    <p className="font-sans text-xs text-ink-muted">
                      Fields marked{' '}
                      <span aria-hidden="true" className="text-error-light">
                        *
                      </span>{' '}
                      are required.
                    </p>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      isLoading={isSubmitting}
                      className="w-full sm:w-auto"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
