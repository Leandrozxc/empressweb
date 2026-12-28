import { motion, useReducedMotion } from 'motion/react';

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Restrained scroll-triggered reveal using GPU-composited opacity + transform.
 * Respects `prefers-reduced-motion` by rendering immediately without hiding content.
 */
export function Reveal({ children, className, delay = 0, y = 14 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, transform: `translateY(${y}px)` }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.52, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
