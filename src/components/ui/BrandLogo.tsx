import primaryLogoLight from '@/assets/empress_primary_logo.png';
import symbolMark from '@/assets/empress_e_watermark_symbol.png';
import { cn } from '@/components/ui/cn';

export interface BrandLogoProps {
  variant?: 'light' | 'dark';
  symbolOnly?: boolean;
  className?: string;
  showSubtext?: boolean;
}

const darkLogoModules = import.meta.glob<{ default: string }>(
  '../../assets/empress-logo-dark.{svg,png,webp}',
  { eager: true },
);

function resolveFirstAsset(modules: Record<string, { default: string }>): string | null {
  const keys = Object.keys(modules).sort((a, b) => {
    const rank = (path: string) =>
      path.endsWith('.svg') ? 0 : path.endsWith('.png') ? 1 : 2;
    return rank(a) - rank(b);
  });
  const firstKey = keys[0];
  return firstKey ? modules[firstKey]?.default ?? null : null;
}

const DARK_LOGO_SRC = resolveFirstAsset(darkLogoModules);

/**
 * Official brand logo & editorial lockup for EMPress and Co.
 * Uses the installed official assets on dark surfaces (`empress_primary_logo.png`)
 * and the standalone symbol mark (`empress_e_watermark_symbol.png`) when `symbolOnly` is set.
 * For light surfaces (`variant="dark"`), uses `empress-logo-dark.*` if supplied,
 * otherwise preserves the editorial typographic lockup.
 */
export function BrandLogo({
  variant = 'light',
  symbolOnly = false,
  className,
  showSubtext = false,
}: BrandLogoProps) {
  const isLight = variant === 'light';

  if (symbolOnly) {
    return (
      <span className={cn('inline-flex items-center', className)}>
        <img
          src={symbolMark}
          alt="EMPress and Co."
          className="h-9 w-auto object-contain"
          decoding="async"
        />
      </span>
    );
  }

  if (isLight) {
    return (
      <span className={cn('inline-flex items-center gap-3', className)}>
        <img
          src={primaryLogoLight}
          alt="EMPress and Co."
          className="h-8 w-auto max-w-[144px] object-contain sm:h-10 sm:max-w-[200px]"
          decoding="async"
        />
        {showSubtext ? (
          <span className="hidden border-l border-border-dark-gold pl-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-muted sm:inline-block">
            Cebu
          </span>
        ) : null}
      </span>
    );
  }

  if (DARK_LOGO_SRC) {
    return (
      <span className={cn('inline-flex items-center gap-3', className)}>
        <img
          src={DARK_LOGO_SRC}
          alt="EMPress and Co."
          className="h-9 w-auto max-w-[200px] object-contain sm:h-10"
          decoding="async"
        />
        {showSubtext ? (
          <span className="hidden border-l border-border-light-strong pl-3 font-sans text-xs font-medium uppercase tracking-[0.18em] text-gold-ink sm:inline-block">
            Cebu
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span className={cn('inline-flex flex-col leading-none select-none', className)}>
      <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
        <span className="font-serif text-[1.45rem] font-medium tracking-[0.06em] text-ink sm:text-[1.6rem]">
          EMPress
        </span>
        <span className="font-serif text-[1.1rem] italic font-normal tracking-[0.02em] text-gold-ink sm:text-[1.2rem]">
          &amp; Co.
        </span>
      </span>
      {showSubtext ? (
        <span className="mt-1.5 font-sans text-xs font-medium uppercase tracking-[0.16em] text-gold-ink">
          Cebu &middot; Photobooth Studio
        </span>
      ) : null}
    </span>
  );
}
