'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useDeviceTier } from '@/lib/use-device-tier';

interface MagneticProps {
  children: React.ReactNode;
  /** how far (px) the element follows the cursor at the edge */
  strength?: number;
  className?: string;
}

/** Pulls its child gently toward the cursor. Desktop + motion-OK only. */
export function Magnetic({ children, strength = 10, className = '' }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { finePointer, reducedMotion } = useDeviceTier();
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 20, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 20, mass: 0.4 });
  const active = finePointer && !reducedMotion;

  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className}`}
      style={active ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!active || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set(((e.clientX - r.left) / r.width - 0.5) * strength * 2);
        y.set(((e.clientY - r.top) / r.height - 0.5) * strength * 2);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
