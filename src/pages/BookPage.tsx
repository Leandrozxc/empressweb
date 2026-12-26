import { AlertCircle, CheckCircle2, Info, RotateCw } from 'lucide-react';
import { useBookingForm } from '@/hooks/useBookingForm';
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
  'w-full rounded-xs border border-border-light-strong bg-ivory px-4 font-sans text-base text-ink placeholder:text-ink-muted transition-colors duration-200 focus:border-navy focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-gold-ink';

const errorTextClassName = 'mt-1.5 font-sans text-xs text-error-light';

function getTodayMinDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function BookPage() {
  const { form, isSubmitting, result, onSubmit, resetInquiry } = useBookingForm();
  const {
    register,
    formState: { errors },
  } = form;

  const isSuccess = Boolean(result?.success);
  const isLocalPreview = result?.mode === 'local-preview';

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

                <p className="mt-6 font-sans text-xs leading-relaxed text-ink-muted">
                  Serving events across Cebu, Philippines.
                </p>
              </div>
            </aside>

            {/* Right column: confirmation card or booking form */}
            <div className="lg:col-span-8">
              {isSuccess && result ? (
                <div
                  role="status"
                  className={cn(
                    'rounded-xs border border-border-light border-l-2 bg-ivory-alt p-8 sm:p-10',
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
                          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.22em] text-ink-muted">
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
                        <p className="mt-5 font-sans text-xs leading-relaxed text-ink-muted">
                          Our team will check date availability and follow up
                          using the contact details you provided.
                        </p>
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
                  className="rounded-xs border border-border-light bg-ivory-alt p-6 sm:p-9 lg:p-10"
                >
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
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-sans text-xs font-medium uppercase tracking-[0.12em] text-navy hover:underline"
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
                        Full Name <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="clientName"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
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
                        <p id="clientName-error" role="alert" className={errorTextClassName}>
                          {errors.clientName.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 2. Contact Info */}
                    <div>
                      <label htmlFor="contactInfo" className={labelClassName}>
                        Email, Phone, or Handle <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="contactInfo"
                        type="text"
                        placeholder="Email, mobile number, or Messenger/IG"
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
                        <p id="contactInfo-error" role="alert" className={errorTextClassName}>
                          {errors.contactInfo.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 3. Event Name */}
                    <div>
                      <label htmlFor="eventName" className={labelClassName}>
                        Event Name <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="eventName"
                        type="text"
                        placeholder="e.g., 18th Birthday, Annual Summit"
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
                        <p id="eventName-error" role="alert" className={errorTextClassName}>
                          {errors.eventName.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 4. Event Type */}
                    <div>
                      <label htmlFor="eventType" className={labelClassName}>
                        Event Type <span className="text-error-light">*</span>
                      </label>
                      <select
                        id="eventType"
                        defaultValue=""
                        aria-invalid={Boolean(errors.eventType)}
                        aria-describedby={errors.eventType ? 'eventType-error' : undefined}
                        className={cn(
                          fieldBaseClassName,
                          'h-12',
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
                        <p id="eventType-error" role="alert" className={errorTextClassName}>
                          {errors.eventType.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 5. Event Date */}
                    <div>
                      <label htmlFor="eventDate" className={labelClassName}>
                        Event Date <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="eventDate"
                        type="date"
                        min={getTodayMinDate()}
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
                        <p id="eventDate-error" role="alert" className={errorTextClassName}>
                          {errors.eventDate.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 6. Expected Guests */}
                    <div>
                      <label htmlFor="expectedGuests" className={labelClassName}>
                        Expected Guests <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="expectedGuests"
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={5000}
                        step={1}
                        placeholder="Estimated headcount"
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
                        <p id="expectedGuests-error" role="alert" className={errorTextClassName}>
                          {errors.expectedGuests.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 7. Event Location */}
                    <div className="sm:col-span-2">
                      <label htmlFor="eventLocation" className={labelClassName}>
                        Venue / City in Cebu <span className="text-error-light">*</span>
                      </label>
                      <input
                        id="eventLocation"
                        type="text"
                        placeholder="Venue name and barangay or city"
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
                        <p id="eventLocation-error" role="alert" className={errorTextClassName}>
                          {errors.eventLocation.message}
                        </p>
                      ) : null}
                    </div>

                    {/* 8. Preferred Service */}
                    <div className="sm:col-span-2">
                      <label htmlFor="preferredService" className={labelClassName}>
                        Preferred Service <span className="text-error-light">*</span>
                      </label>
                      <select
                        id="preferredService"
                        defaultValue=""
                        aria-invalid={Boolean(errors.preferredService)}
                        aria-describedby={
                          errors.preferredService ? 'preferredService-error' : undefined
                        }
                        className={cn(
                          fieldBaseClassName,
                          'h-12',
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
                        <p
                          id="preferredService-error"
                          role="alert"
                          className={errorTextClassName}
                        >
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
                        placeholder="Custom frame notes, event hours, setup instructions, or questions..."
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
                      {errors.additionalRequirements ? (
                        <p
                          id="additionalRequirements-error"
                          role="alert"
                          className={errorTextClassName}
                        >
                          {errors.additionalRequirements.message}
                        </p>
                      ) : (
                        <p
                          id="additionalRequirements-hint"
                          className="mt-1.5 font-sans text-xs text-ink-muted"
                        >
                          Maximum 1,500 characters. No online payment required.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border-light pt-6 sm:flex-row sm:items-center">
                    <p className="font-sans text-xs text-ink-muted">
                      Fields marked <span className="text-error-light">*</span> are required.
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
