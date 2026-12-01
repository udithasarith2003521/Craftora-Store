'use client';

import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useDeviceTier } from '@/lib/use-device-tier';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** max rotation in degrees */
  max?: number;
  /** show the cursor-following specular highlight */
  glare?: boolean;
}

/**
 * 3D perspective tilt with a specular light that follows the cursor.
 * Falls back to a plain wrapper on touch / low-power / reduced-motion devices.
 */
export function TiltCard({ children, className = '', max = 9, glare = true }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { finePointer, reducedMotion, ready } = useDeviceTier();
  const enabled = ready && finePointer && !reducedMotion;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 260, damping: 22, mass: 0.5 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);
  const hover = useSpring(0, { stiffness: 200, damping: 24 });

  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const z = useTransform(hover, [0, 1], [0, 24]);
  const gx = useTransform(sx, (v) => `${v * 100}%`);
  const gy = useTransform(sy, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgb(255 255 255 / 0.14), rgb(var(--lime) / 0.08) 30%, transparent 60%)`;

  if (!enabled) {
    return <div className={`relative w-full ${className}`}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          const r = ref.current?.getBoundingClientRect();
          if (!r) return;
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerEnter={() => hover.set(1)}
        onPointerLeave={() => {
          hover.set(0);
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX, rotateY, z, transformStyle: 'preserve-3d' }}
        className={`relative w-full will-change-transform ${className}`}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] mix-blend-screen"
            style={{ background: glareBg, opacity: hover }}
          />
        )}
      </motion.div>
    </div>
  );
}
