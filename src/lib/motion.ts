/**
 * Shared EMPress motion tokens — aligned with src/styles/theme.css.
 * Single source of truth for easing curves, spring configs, and duration budgets.
 */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const CAROUSEL_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 34,
  mass: 0.9,
};

export const DURATION = {
  press: 0.16,
  ui: 0.2,
  panelEnter: 0.28,
  panelExit: 0.2,
  reveal: 0.45,
} as const;

export const SWIPE_VELOCITY_THRESHOLD = 0.11; // px/ms (~110 px/s flick)
export const HERO_SWIPE_DISTANCE_PX = 50;
export const LIGHTBOX_SWIPE_DISTANCE_PX = 60;
