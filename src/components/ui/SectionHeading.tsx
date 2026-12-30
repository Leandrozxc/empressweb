import { cn } from '@/components/ui/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  theme?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  theme = 'light',
  align = 'left',
  className,
}: SectionHeadingProps) {
  const isDark = theme === 'dark';
  const isCenter = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        isCenter ? 'mx-auto max-w-2xl items-center text-center' : 'max-w-2xl items-start text-left',
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            !isCenter && 'eyebrow-rule',
            'font-sans text-eyebrow font-medium uppercase',
            isDark ? 'text-gold' : 'text-gold-ink',
          )}
        >
          {eyebrow}
        </p>
      ) : null}

      <h2
        className={cn(
          'font-serif text-h2 font-normal tracking-[-0.012em]',
          isDark ? 'text-ink-on-dark' : 'text-ink',
        )}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={cn(
            'max-w-[58ch] font-sans text-base leading-relaxed',
            isDark ? 'text-ink-on-dark-muted' : 'text-ink-secondary',
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
