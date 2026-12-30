import { cn } from '@/components/ui/cn';

export interface PrintStripDiagramProps {
  format: '1x4' | '2x8' | '4x6';
  theme?: 'light' | 'dark';
  className?: string;
}

/**
 * Minimalist CSS-hairline proportion specimen representing Empress Photobooth's
 * default print formats: 1×4 cut strip, 2×8 twin sheet (cut to two 1×4 strips),
 * and 4×6 landscape card — obeying a 12px minimum readable label floor.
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
  const slotBg = isDark ? 'bg-navy-royal/70' : 'bg-ivory-alt';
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
                className={cn('aspect-[4/3] w-full border', innerBorder, slotBg)}
              />
            ))}
          </div>
          <div className={cn('mt-3 flex flex-col items-center border-t pt-2 text-center', innerBorder)}>
            <span
              className={cn(
                'editorial-nums whitespace-nowrap font-sans text-xs font-medium tracking-[0.06em]',
                labelColor,
              )}
            >
              1&times;4 Strip
            </span>
            <span className={cn('mt-0.5 font-serif text-xs italic', subColor)}>
              Empress
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (format === '4x6') {
    return (
      <div className={cn('flex items-center justify-center', className)} aria-hidden="true">
        <div
          className={cn(
            'flex aspect-[3/2] w-[156px] flex-col justify-between rounded-xs border p-2.5 sm:w-[196px]',
            paperBg,
            frameBorder,
          )}
        >
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className={cn('h-full w-full border', innerBorder, slotBg)}
              />
            ))}
          </div>
          <div className={cn('mt-2 flex items-center justify-between border-t pt-1.5', innerBorder)}>
            <span
              className={cn(
                'editorial-nums font-sans text-xs font-medium tracking-[0.06em]',
                labelColor,
              )}
            >
              4&times;6 Card
            </span>
            <span className={cn('font-serif text-xs italic', subColor)}>
              Empress
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', className)} aria-hidden="true">
      <div className={cn('grid grid-cols-2 rounded-xs border', paperBg, frameBorder)}>
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className={cn(
              'flex w-[62px] flex-col p-1.5 sm:w-[84px] sm:p-2',
              copy === 1 ? cn('border-l border-dashed', frameBorder) : '',
            )}
          >
            <div className="flex flex-col gap-1.5">
              {[1, 2, 3, 4].map((slot) => (
                <div
                  key={slot}
                  className={cn('aspect-[4/3] w-full border', innerBorder, slotBg)}
                />
              ))}
            </div>
            <div className={cn('mt-2 flex flex-col items-center border-t pt-1.5 text-center', innerBorder)}>
              <span
                className={cn(
                  'editorial-nums whitespace-nowrap font-sans text-xs font-medium tracking-[0.04em]',
                  labelColor,
                )}
              >
                {copy === 0 ? '2×8' : '→ 1×4'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
