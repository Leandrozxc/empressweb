import { PREFERRED_SERVICE_OPTIONS, type PreferredServiceOption } from '@/types';

export const PRICING_RATES = {
  basePackagePhp: 4000,
  standardHours: 5,
  minHours: 5,
  maxHours: 10,
  extensionPerHourPhp: 500,
  preferentialDiscountPhp: 500,
  discountedFloorPhp: 3500,
} as const;

export type DiscountOption = 'none' | 'student' | 'crew-meals';

export type CalculatorPrintFormatId = '2x8' | '4x6' | 'custom';

export interface DiscountOptionConfig {
  id: DiscountOption;
  label: string;
  shortLabel: string;
  description: string;
  badge: string;
  discountPhp: number;
}

export const DISCOUNT_OPTIONS: readonly DiscountOptionConfig[] = [
  {
    id: 'none',
    label: 'Standard Rate',
    shortLabel: 'Standard',
    description: '₱4,000 for 5 hours with all standard inclusions.',
    badge: '₱4,000 base',
    discountPhp: 0,
  },
  {
    id: 'student',
    label: 'Student Discount',
    shortLabel: 'Student',
    description: 'For student, campus, and university organization events.',
    badge: '−₱500',
    discountPhp: PRICING_RATES.preferentialDiscountPhp,
  },
  {
    id: 'crew-meals',
    label: 'Crew Meal Option',
    shortLabel: 'Crew Meals',
    description: 'When our on-site team is included in event meals (3–5 personnel).',
    badge: '−₱500',
    discountPhp: PRICING_RATES.preferentialDiscountPhp,
  },
] as const;

export interface CalculatorPrintFormatConfig {
  id: CalculatorPrintFormatId;
  label: string;
  subtitle: string;
  preferredServiceValue: PreferredServiceOption;
  requiresCustomQuote: boolean;
}

export const CALCULATOR_PRINT_FORMATS: readonly CalculatorPrintFormatConfig[] = [
  {
    id: '2x8',
    label: '2×8 Twin Strips',
    subtitle: 'Cut into two 1×4 strips · Default',
    preferredServiceValue: PREFERRED_SERVICE_OPTIONS[0],
    requiresCustomQuote: false,
  },
  {
    id: '4x6',
    label: '4×6 Landscape Cards',
    subtitle: 'Same base rate · Horizontal',
    preferredServiceValue: PREFERRED_SERVICE_OPTIONS[1],
    requiresCustomQuote: false,
  },
  {
    id: 'custom',
    label: 'Borderless / Custom Format',
    subtitle: 'Custom sizes quoted on inquiry',
    preferredServiceValue: PREFERRED_SERVICE_OPTIONS[2],
    requiresCustomQuote: true,
  },
] as const;

export interface PackageEstimateInput {
  sessionHours: number;
  discount: DiscountOption;
  printFormat: CalculatorPrintFormatId;
}

export interface PackageEstimateResult {
  sessionHours: number;
  extendedHours: number;
  basePhp: number;
  extensionPhp: number;
  discountPhp: number;
  discountOption: DiscountOption;
  discountLabel: string;
  estimatedTotalPhp: number;
  printFormat: CalculatorPrintFormatId;
  printFormatLabel: string;
  preferredServiceValue: PreferredServiceOption;
  requiresCustomFormatQuote: boolean;
  crewMealNote: string | null;
}

export function clampSessionHours(hours: number): number {
  if (!Number.isFinite(hours)) return PRICING_RATES.standardHours;
  const rounded = Math.round(hours);
  return Math.min(PRICING_RATES.maxHours, Math.max(PRICING_RATES.minHours, rounded));
}

export function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString('en-US')}`;
}

export function parseDiscountParam(raw: string | null): DiscountOption {
  const normalized = raw?.trim().toLowerCase();
  if (normalized === 'student') return 'student';
  if (normalized === 'crew-meals') return 'crew-meals';
  return 'none';
}

export function mapPreferredServiceToFormatId(
  preferredService: string | undefined,
): CalculatorPrintFormatId {
  if (preferredService === PREFERRED_SERVICE_OPTIONS[1]) {
    return '4x6';
  }
  if (
    preferredService === PREFERRED_SERVICE_OPTIONS[2] ||
    preferredService === PREFERRED_SERVICE_OPTIONS[3]
  ) {
    return 'custom';
  }
  return '2x8';
}

export function calculatePackageEstimate(input: PackageEstimateInput): PackageEstimateResult {
  const sessionHours = clampSessionHours(input.sessionHours);
  const extendedHours = sessionHours - PRICING_RATES.standardHours;
  const extensionPhp = extendedHours * PRICING_RATES.extensionPerHourPhp;
  const discountPhp = input.discount === 'none' ? 0 : PRICING_RATES.preferentialDiscountPhp;
  const basePhp = PRICING_RATES.basePackagePhp;
  const estimatedTotalPhp = basePhp - discountPhp + extensionPhp;

  const discountConfig =
    DISCOUNT_OPTIONS.find((opt) => opt.id === input.discount) ?? DISCOUNT_OPTIONS[0];
  const formatConfig =
    CALCULATOR_PRINT_FORMATS.find((fmt) => fmt.id === input.printFormat) ??
    CALCULATOR_PRINT_FORMATS[0];

  return {
    sessionHours,
    extendedHours,
    basePhp,
    extensionPhp,
    discountPhp,
    discountOption: discountConfig.id,
    discountLabel: discountConfig.label,
    estimatedTotalPhp,
    printFormat: formatConfig.id,
    printFormatLabel: formatConfig.label,
    preferredServiceValue: formatConfig.preferredServiceValue,
    requiresCustomFormatQuote: formatConfig.requiresCustomQuote,
    crewMealNote:
      discountConfig.id === 'crew-meals'
        ? 'Includes event meals for our on-site crew (3–5 personnel depending on availability).'
        : null,
  };
}

export function buildBookUrlWithEstimate(input: PackageEstimateInput): string {
  const sessionHours = clampSessionHours(input.sessionHours);
  const formatConfig =
    CALCULATOR_PRINT_FORMATS.find((fmt) => fmt.id === input.printFormat) ??
    CALCULATOR_PRINT_FORMATS[0];
  const params = new URLSearchParams();
  params.set('hours', String(sessionHours));
  params.set('service', formatConfig.preferredServiceValue);
  if (input.discount !== 'none') {
    params.set('discount', input.discount);
  }
  return `/book?${params.toString()}`;
}

const RATE_PREFERENCE_TAG_REGEX = /^\[Rate Preference:[^\]]*\]\s*/i;
const MAX_NOTES_LENGTH = 1500;

export function mergeDiscountIntoNotes(
  notes: string | undefined,
  discount: DiscountOption,
  estimatedTotalPhp: number,
): string | undefined {
  if (discount === 'none') {
    const trimmed = notes?.trim();
    return trimmed ? trimmed : undefined;
  }

  const tag =
    discount === 'student'
      ? `[Rate Preference: Student Discount (−₱500) · Est. ${formatPhp(estimatedTotalPhp)}]`
      : `[Rate Preference: Crew Meal Option (−₱500, 3–5 personnel) · Est. ${formatPhp(estimatedTotalPhp)}]`;

  const cleanedNotes = (notes ?? '').trim().replace(RATE_PREFERENCE_TAG_REGEX, '').trim();
  const combined = cleanedNotes ? `${tag}\n${cleanedNotes}` : tag;

  if (combined.length <= MAX_NOTES_LENGTH) {
    return combined;
  }
  return combined.slice(0, MAX_NOTES_LENGTH).trimEnd();
}
