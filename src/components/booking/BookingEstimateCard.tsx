import {
  calculatePackageEstimate,
  formatPhp,
  mapPreferredServiceToFormatId,
  type DiscountOption,
} from '@/lib/pricing';

interface BookingEstimateCardProps {
  sessionHours: number;
  discount: DiscountOption;
  preferredService: string;
}

export function BookingEstimateCard({
  sessionHours,
  discount,
  preferredService,
}: BookingEstimateCardProps) {
  const formatId = mapPreferredServiceToFormatId(preferredService);
  const estimate = calculatePackageEstimate({
    sessionHours,
    discount,
    printFormat: formatId,
  });

  return (
    <div className="mt-8 rounded-xs border border-border-light-strong bg-ivory-alt p-5">
      <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
        Live Package Estimate
      </p>

      <div
        aria-live="polite"
        aria-atomic="true"
        className="mt-3 flex items-baseline justify-between gap-2 border-b border-border-light pb-3"
      >
        <span className="editorial-nums font-serif text-3xl font-normal text-ink">
          {formatPhp(estimate.estimatedTotalPhp)}
        </span>
        <span className="editorial-nums font-sans text-xs text-ink-muted">
          {estimate.sessionHours} hrs &middot; Unli prints
        </span>
      </div>

      <dl className="mt-3 space-y-1.5 border-b border-border-light pb-3 font-sans text-xs">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink-secondary">Base 5-hr package</dt>
          <dd className="editorial-nums font-medium text-ink">
            {formatPhp(estimate.basePhp)}
          </dd>
        </div>
        {estimate.extendedHours > 0 ? (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="editorial-nums text-ink-secondary">
              Extended hours (+{estimate.extendedHours} hr)
            </dt>
            <dd className="editorial-nums font-medium text-ink">
              +{formatPhp(estimate.extensionPhp)}
            </dd>
          </div>
        ) : null}
        {estimate.discountPhp > 0 ? (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-gold-ink">{estimate.discountLabel}</dt>
            <dd className="editorial-nums font-medium text-gold-ink">
              &minus;{formatPhp(estimate.discountPhp)}
            </dd>
          </div>
        ) : null}
      </dl>

      {estimate.requiresCustomFormatQuote ? (
        <p className="mt-3 font-sans text-xs leading-relaxed text-gold-ink">
          Base estimate shown &mdash; custom sizes &amp; borderless specs are quoted personally on inquiry.
        </p>
      ) : null}

      <ul className="mt-3 space-y-1.5 font-sans text-xs leading-relaxed text-ink-secondary">
        <li className="editorial-nums">
          <strong className="font-medium text-ink">Standard:</strong> ₱4,000 for 5 hrs (+₱500 / hour)
        </li>
        <li className="editorial-nums">
          <strong className="font-medium text-ink">Preferential (choose one):</strong> ₱3,500 student discount or crew-meal option (3&ndash;5 personnel depending on availability). Discounts do not stack.
        </li>
      </ul>

      <p className="mt-3 border-t border-border-light pt-2.5 font-sans text-[11px] leading-relaxed text-ink-muted">
        Estimate only &mdash; final quote is confirmed personally within 24 hours. No online payment required.
      </p>
    </div>
  );
}
