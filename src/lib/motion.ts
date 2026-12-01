import type { Variants, Transition } from 'framer-motion';

export const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.6,
};

export const SPRING_TILT = {
  stiffness: 260,
  damping: 22,
  mass: 0.5,
};

export const TRANSITION_BASE: Transition = {
  duration: 0.4,
  ease: EASE_EXPO,
};

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (custom = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: custom,
      ease: EASE_EXPO,
    },
  }),
};

export const depthRevealVariant: Variants = {
  hidden: { opacity: 0, y: 42, scale: 0.96 },
  visible: (idx = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      delay: Math.min(idx * 0.06, 0.36),
      ease: EASE_EXPO,
    },
  }),
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

export const hairlineDrawVariant: Variants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 0.7, ease: EASE_EXPO },
  },
};
