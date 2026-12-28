import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/components/ui/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-light' | 'outline-dark' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
  isLoading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'border border-gold bg-gold text-navy hover:border-gold-hover hover:bg-gold-hover active:border-gold-press active:bg-gold-press',
  secondary:
    'border border-navy bg-navy text-ivory hover:border-navy-elevated hover:bg-navy-elevated active:bg-navy-royal',
  'outline-light':
    'border border-[rgba(248,252,247,0.34)] bg-transparent text-ivory hover:border-gold hover:text-gold',
  'outline-dark':
    'border border-[rgba(3,29,62,0.28)] bg-transparent text-navy hover:border-navy hover:bg-navy hover:text-ivory',
  ghost:
    'border border-transparent bg-transparent text-current underline-offset-4 hover:underline',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'min-h-11 px-4 text-xs tracking-[0.12em] sm:h-9 sm:min-h-0',
  md: 'h-11 px-6 text-xs tracking-[0.14em]',
  lg: 'h-[3.25rem] px-8 text-[13px] tracking-[0.15em]',
};

const baseClasses =
  'empress-press inline-flex cursor-pointer items-center justify-center gap-2 rounded-xs font-sans font-medium uppercase whitespace-nowrap no-underline disabled:cursor-not-allowed disabled:opacity-55';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    to,
    isLoading = false,
    disabled,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);

  if (to) {
    const {
      id,
      onClick,
      tabIndex,
      'aria-current': ariaCurrent,
      'aria-label': ariaLabel,
    } = props;

    return (
      <Link
        id={id}
        to={to}
        aria-current={ariaCurrent}
        aria-label={ariaLabel}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : tabIndex}
        className={cn(classes, disabled && 'pointer-events-none opacity-55')}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onClick?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
        }}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={classes}
      {...props}
    >
      {isLoading ? (
        <Loader2
          className="h-4 w-4 shrink-0 animate-spin"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
});
