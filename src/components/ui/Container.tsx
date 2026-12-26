import { cn } from '@/components/ui/cn';

export interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'narrow' | 'default' | 'wide';
}

const sizeClasses: Record<NonNullable<ContainerProps['size']>, string> = {
  narrow: 'max-w-3xl px-5 sm:px-8',
  default: 'max-w-6xl px-5 sm:px-8 lg:px-10',
  wide: 'max-w-[82rem] px-5 sm:px-8 lg:px-12',
};

export function Container({
  children,
  className,
  size = 'default',
}: ContainerProps) {
  return (
    <div className={cn('mx-auto w-full', sizeClasses[size], className)}>
      {children}
    </div>
  );
}
