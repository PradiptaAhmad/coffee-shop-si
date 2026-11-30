import type { Transition, Variants } from 'motion/react';

/**
 * Editorial easing: responsive start with calm, tactile deceleration.
 */
export const EASE_EDITORIAL: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Crisp physical spring for overlays (CartDrawer, ProductModal) without overshoot bounce.
 */
export const SPRING_OVERLAY: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 34,
  mass: 0.9,
};

/**
 * Snappy spring for shared-layout pills and tab underlines.
 */
export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 36,
};

/**
 * Viewport reveal configuration: animate once when 20% visible.
 */
export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
} as const;

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: EASE_EDITORIAL,
    },
  },
};

export function staggerContainer(staggerDelay = 0.07): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
      },
    },
  };
}

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASE_EDITORIAL,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: 0.18,
      ease: EASE_EDITORIAL,
    },
  },
};

export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: EASE_EDITORIAL },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_EDITORIAL },
  },
};

export const modalPanelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_OVERLAY,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: 0.16, ease: EASE_EDITORIAL },
  },
};

export const drawerPanelVariants: Variants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: SPRING_OVERLAY,
  },
  exit: {
    x: '100%',
    transition: { duration: 0.22, ease: EASE_EDITORIAL },
  },
};
