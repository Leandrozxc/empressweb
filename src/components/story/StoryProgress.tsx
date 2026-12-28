import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

function StoryProgressBar() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const transform = useTransform(smoothProgress, (value) => `scaleX(${value})`);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-[var(--navbar-height)] z-30 h-[2px] origin-left bg-gold"
      style={{ transform }}
    />
  );
}

/**
 * Fixed 2px hairline gold reading-progress indicator seated beneath the navbar.
 * Driven strictly by composite `scaleX` and disabled under reduced motion.
 */
export function StoryProgress() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return <StoryProgressBar />;
}
