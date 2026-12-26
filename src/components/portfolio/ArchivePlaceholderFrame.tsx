import { cn } from '@/components/ui/cn';

export interface ArchivePlaceholderFrameProps {
  label: string;
  caption?: string;
  theme?: 'light' | 'dark';
  aspectClassName?: string;
  indexLabel?: string;
  className?: string;
}

/**
 * Honest architectural frame placeholder shown where curated EMPress event
 * photography has not yet been uploaded. Never fabricates fake clients or dates.
 */
export function ArchivePlaceholderFrame({
  label,
  caption,
  theme = 'light',
  aspectClassName = 'aspect-[4/5]',
  indexLabel,
  className,
}: ArchivePlaceholderFrameProps) {
  const isDark = theme === 'dark';

  return (
    <div
      className={cn(
        'relative flex w-full flex-col justify-between rounded-xs border p-5 sm:p-6',
        aspectClassName,
        isDark
          ? 'border-border-dark-gold bg-navy-royal text-ink-on-dark'
          : 'border-border-light bg-ivory-alt text-ink',
        className,
      )}
    >
      {/* Top quiet architectural corner line & index */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'h-px w-6',
            isDark ? 'bg-gold-muted/60' : 'bg-gold-ink/40',
          )}
          aria-hidden="true"
        />
        {indexLabel ? (
          <span
            className={cn(
              'editorial-nums font-sans text-[10px] font-medium uppercase tracking-[0.24em]',
              isDark ? 'text-gold-muted' : 'text-gold-ink',
            )}
          >
            {indexLabel}
          </span>
        ) : null}
      </div>

      {/* Inner hairline specimen frame */}
      <div
        className={cn(
          'my-6 flex flex-1 flex-col items-center justify-center rounded-xs border px-5 text-center',
          isDark ? 'border-border-dark' : 'border-border-light',
        )}
      >
        <span
          className={cn(
            'font-sans text-[10px] font-medium uppercase tracking-[0.26em]',
            isDark ? 'text-gold-muted' : 'text-gold-ink',
          )}
        >
          Archive Frame
        </span>
        <p
          className={cn(
            'mt-3 font-serif text-xl font-normal leading-snug sm:text-2xl',
            isDark ? 'text-ink-on-dark' : 'text-ink',
          )}
        >
          {label}
        </p>
        {caption ? (
          <p
            className={cn(
              'mt-2 max-w-[26ch] font-sans text-xs leading-relaxed',
              isDark ? 'text-ink-on-dark-subtle' : 'text-ink-muted',
            )}
          >
            {caption}
          </p>
        ) : null}
      </div>

      {/* Bottom quiet rule */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'font-sans text-[10px] uppercase tracking-[0.2em]',
            isDark ? 'text-ink-on-dark-subtle' : 'text-ink-muted',
          )}
        >
          Awaiting curation
        </span>
        <span
          className={cn(
            'h-px w-6',
            isDark ? 'bg-gold-muted/60' : 'bg-gold-ink/40',
          )}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
