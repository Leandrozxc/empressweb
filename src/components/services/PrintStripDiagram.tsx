import { cn } from '@/components/ui/cn';

export interface PrintStripDiagramProps {
  format: '1x4' | '2x6';
  theme?: 'light' | 'dark';
  className?: string;
}

/**
 * Minimalist CSS-hairline proportion specimen representing EMPress's verified
 * 1×4 and 2×6 print strip formats (pure geometric craft, no fake photos).
 */
export function PrintStripDiagram({
  format,
  theme = 'light',
  className,
}: PrintStripDiagramProps) {
  const isDark = theme === 'dark';
  const frameBorder = isDark ? 'border-border-dark-gold' : 'border-border-light-strong';
  const innerBorder = isDark ? 'border-border-dark' : 'border-border-light';
  const paperBg = isDark ? 'bg-navy' : 'bg-ivory';
  const labelColor = isDark ? 'text-gold-muted' : 'text-gold-ink';
  const subColor = isDark ? 'text-ink-on-dark-subtle' : 'text-ink-muted';

  if (format === '1x4') {
    return (
      <div className={cn('flex items-center justify-center', className)} aria-hidden="true">
        <div
          className={cn(
            'flex w-[112px] flex-col rounded-xs border p-2.5 sm:w-[124px]',
            paperBg,
            frameBorder,
          )}
        >
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className={cn(
                  'aspect-[4/3] w-full border',
                  innerBorder,
                  isDark ? 'bg-navy-royal/70' : 'bg-ivory-alt',
                )}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-col items-center border-t pt-2 text-center border-current/10">
            <span className={cn('editorial-nums font-sans text-[9px] font-medium uppercase tracking-[0.22em]', labelColor)}>
              1&times;4 Strip
            </span>
            <span className={cn('mt-0.5 font-serif text-[10px] italic', subColor)}>
              EMPress &amp; Co.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', className)} aria-hidden="true">
      <div className="flex items-center gap-3">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className={cn(
              'flex w-[92px] flex-col rounded-xs border p-2 sm:w-[100px]',
              paperBg,
              frameBorder,
            )}
          >
            <div className="flex flex-col gap-1.5">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={cn(
                    'aspect-[4/3] w-full border',
                    innerBorder,
                    isDark ? 'bg-navy-royal/70' : 'bg-ivory-alt',
                  )}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-col items-center border-t pt-2 text-center border-current/10">
              <span className={cn('editorial-nums font-sans text-[8.5px] font-medium uppercase tracking-[0.2em]', labelColor)}>
                2&times;6
              </span>
              <span className={cn('mt-0.5 font-serif text-[9.5px] italic', subColor)}>
                EMPress
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
