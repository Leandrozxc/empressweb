import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CALCULATOR_PRINT_FORMATS,
  DISCOUNT_OPTIONS,
  PRICING_RATES,
  buildBookUrlWithEstimate,
  calculatePackageEstimate,
  formatPhp,
  type CalculatorPrintFormatId,
  type DiscountOption,
} from '@/lib/pricing';
import { Button } from '@/components/ui/Button';
import { cn } from '@/components/ui/cn';

const DURATION_CHOICES = [5, 6, 7, 8, 9, 10] as const;

export function PackageEstimateCalculator() {
  const [sessionHours, setSessionHours] = useState<number>(PRICING_RATES.standardHours);
  const [discount, setDiscount] = useState<DiscountOption>('none');
  const [printFormat, setPrintFormat] = useState<CalculatorPrintFormatId>('2x8');

  const estimate = useMemo(
    () => calculatePackageEstimate({ sessionHours, discount, printFormat }),
    [sessionHours, discount, printFormat],
  );

  const bookingUrl = useMemo(
    () => buildBookUrlWithEstimate({ sessionHours, discount, printFormat }),
    [sessionHours, discount, printFormat],
  );

  return (
    <div className="overflow-hidden rounded-xs border border-border-light-strong bg-ivory">
      <div className="grid lg:grid-cols-12">
        {/* Controls Column */}
        <div className="p-6 sm:p-8 lg:col-span-7">
          <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
            Estimate Calculator
          </p>
          <h3 className="mt-2 font-serif text-h3 font-normal text-ink">
            Estimate your package rate.
          </h3>
          <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
            Choose your session duration, preferential rate (if applicable), and print format to preview your estimate before checking availability.
          </p>

          {/* 1. Session Duration */}
          <div className="mt-7">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink">
              Session Duration (5&ndash;10 Hours)
            </p>
            <div
              role="group"
              aria-label="Session duration in hours"
              className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
            >
              {DURATION_CHOICES.map((hours) => {
                const active = sessionHours === hours;
                const extraPhp = (hours - PRICING_RATES.standardHours) * PRICING_RATES.extensionPerHourPhp;
                return (
                  <button
                    key={hours}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSessionHours(hours)}
                    className={cn(
                      'empress-press flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xs border px-2 py-2.5 text-center transition-colors duration-200',
                      active
                        ? 'border-navy bg-navy text-ivory'
                        : 'border-border-light-strong bg-ivory-alt text-ink hover:border-navy',
                    )}
                  >
                    <span className="editorial-nums font-sans text-sm font-medium leading-tight">
                      {hours} hrs
                    </span>
                    <span
                      className={cn(
                        'editorial-nums mt-0.5 font-sans text-[11px] leading-tight',
                        active ? 'text-gold' : 'text-ink-muted',
                      )}
                    >
                      {extraPhp === 0 ? 'Standard' : `+${formatPhp(extraPhp)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Preferential Rate (Mutually Exclusive) */}
          <fieldset className="mt-7 border-0 p-0">
            <legend className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink">
              Preferential Rate (Choose One)
            </legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {DISCOUNT_OPTIONS.map((option) => {
                const checked = discount === option.id;
                const inputId = `calc-discount-${option.id}`;
                return (
                  <label
                    key={option.id}
                    htmlFor={inputId}
                    className="relative block cursor-pointer"
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="calc-discount"
                      value={option.id}
                      checked={checked}
                      onChange={() => setDiscount(option.id)}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'flex h-full flex-col justify-between rounded-xs border p-3.5 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-ink',
                        checked
                          ? 'border-navy bg-ivory-alt ring-1 ring-inset ring-navy'
                          : 'border-border-light-strong bg-ivory hover:border-navy',
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="font-sans text-xs font-medium text-ink">
                          {option.label}
                        </span>
                        <span className="editorial-nums shrink-0 font-sans text-[11px] font-medium text-gold-ink">
                          {option.badge}
                        </span>
                      </span>
                      <span className="mt-1.5 font-sans text-[11px] leading-relaxed text-ink-muted">
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="mt-2.5 font-sans text-xs text-ink-muted">
              Student discount and crew-meal rate do not stack (₱3,500 base floor for 5 hours).
            </p>
          </fieldset>

          {/* 3. Print Format */}
          <fieldset className="mt-7 border-0 p-0">
            <legend className="font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink">
              Print Format
            </legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              {CALCULATOR_PRINT_FORMATS.map((fmt) => {
                const checked = printFormat === fmt.id;
                const inputId = `calc-format-${fmt.id}`;
                return (
                  <label
                    key={fmt.id}
                    htmlFor={inputId}
                    className="relative block cursor-pointer"
                  >
                    <input
                      id={inputId}
                      type="radio"
                      name="calc-format"
                      value={fmt.id}
                      checked={checked}
                      onChange={() => setPrintFormat(fmt.id)}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'flex h-full flex-col justify-between rounded-xs border p-3.5 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-ink',
                        checked
                          ? 'border-navy bg-ivory-alt ring-1 ring-inset ring-navy'
                          : 'border-border-light-strong bg-ivory hover:border-navy',
                      )}
                    >
                      <span className="font-sans text-xs font-medium text-ink">
                        {fmt.label}
                      </span>
                      <span className="mt-1.5 font-sans text-[11px] leading-relaxed text-ink-muted">
                        {fmt.subtitle}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Summary Column (Midnight Navy Plate) */}
        <div
          data-surface="dark"
          className="flex flex-col justify-between border-t border-border-dark-gold bg-navy p-6 text-ink-on-dark sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0"
        >
          <div>
            <p className="font-sans text-eyebrow font-medium uppercase text-gold">
              Estimated Total
            </p>
            <div aria-live="polite" aria-atomic="true">
              <p className="editorial-nums mt-3 font-serif text-display font-normal text-ink-on-dark">
                {formatPhp(estimate.estimatedTotalPhp)}
              </p>
              <p className="editorial-nums mt-1.5 font-sans text-xs text-gold-muted">
                {estimate.sessionHours}-hour session &middot; {estimate.discountLabel}
              </p>
            </div>

            {estimate.requiresCustomFormatQuote ? (
              <p className="mt-4 rounded-xs border border-border-dark-gold bg-navy-royal px-3.5 py-2.5 font-sans text-xs leading-relaxed text-gold">
                Base estimate shown &mdash; custom sizes &amp; borderless specs are quoted personally on inquiry.
              </p>
            ) : null}

            <dl className="mt-6 space-y-2.5 border-t border-border-dark pt-5 font-sans text-xs">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-on-dark-muted">5-Hour Standard Package</dt>
                <dd className="editorial-nums font-medium text-ink-on-dark">
                  {formatPhp(estimate.basePhp)}
                </dd>
              </div>
              {estimate.extendedHours > 0 ? (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="editorial-nums text-ink-on-dark-muted">
                    Extended Hours (+{estimate.extendedHours} hr &times; ₱500)
                  </dt>
                  <dd className="editorial-nums font-medium text-ink-on-dark">
                    +{formatPhp(estimate.extensionPhp)}
                  </dd>
                </div>
              ) : null}
              {estimate.discountPhp > 0 ? (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-gold">{estimate.discountLabel}</dt>
                  <dd className="editorial-nums font-medium text-gold">
                    &minus;{formatPhp(estimate.discountPhp)}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4 border-t border-border-dark pt-2.5">
                <dt className="text-ink-on-dark-muted">Print Format</dt>
                <dd className="text-right font-medium text-ink-on-dark">
                  {estimate.printFormatLabel}
                </dd>
              </div>
            </dl>

            <p className="mt-5 border-t border-border-dark pt-4 font-sans text-xs leading-relaxed text-ink-on-dark-muted">
              Unli prints &middot; Instant QR soft copies &middot; Exclusive timelapse &middot; Custom layout &amp; revisions &middot; 3&ndash;5 on-site crew
            </p>
          </div>

          <div className="mt-7">
            <Button to={bookingUrl} variant="primary" size="md" className="w-full justify-center">
              Check Availability with Estimate
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Button>
            <p className="mt-3 font-sans text-[11px] leading-relaxed text-ink-on-dark-subtle">
              Estimate only &mdash; final rate including venue logistics or custom format specs is confirmed personally within 24 hours. No online payment required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
