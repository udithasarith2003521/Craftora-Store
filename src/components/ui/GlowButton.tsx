'use client';

import { forwardRef, useState } from 'react';
import { Magnetic } from '@/components/ui/Magnetic';

type Variant = 'primary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-lime text-bg-0 shadow-[0_0_0_1px_rgb(var(--lime)/0.6),0_8px_30px_-6px_rgb(var(--lime)/0.55)] hover:shadow-[0_0_0_1px_rgb(var(--lime)),0_10px_44px_-4px_rgb(var(--lime)/0.75)] hover:bg-[rgb(var(--lime))]',
  ghost:
    'bg-bg-2/70 text-txt-0 border border-line hover:border-line-strong hover:bg-bg-3/80 backdrop-blur-md',
  outline:
    'bg-transparent text-lime border border-lime/50 hover:bg-lime/10 hover:border-lime hover:shadow-lime-sm',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-14 px-7 text-base gap-2.5',
};

/** Shared class string so links / anchors can look identical to GlowButton. */
export function glowButtonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return [
    'relative inline-flex items-center justify-center overflow-hidden rounded-xl font-semibold tracking-tight',
    'transition-[box-shadow,background-color,border-color,color,transform] duration-300 ease-expo active:scale-[0.97]',
    'disabled:opacity-50 disabled:pointer-events-none select-none',
    VARIANTS[variant],
    SIZES[size],
    extra,
  ].join(' ');
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/** Click glow ripple — drop inside any `relative overflow-hidden` element. */
export function useRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const spawn = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((p) => [...p, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    window.setTimeout(() => setRipples((p) => p.filter((x) => x.id !== id)), 650);
  };
  const node = (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/50 animate-[ripple_650ms_ease-out_forwards]"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </span>
  );
  return { spawn, node };
}

export interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  magnetic?: boolean;
}

export const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(function GlowButton(
  { variant = 'primary', size = 'md', magnetic = true, className = '', children, onPointerDown, ...rest },
  ref
) {
  const { spawn, node } = useRipple();
  const btn = (
    <button
      ref={ref}
      className={glowButtonClass(variant, size, className)}
      onPointerDown={(e) => {
        spawn(e);
        onPointerDown?.(e);
      }}
      {...rest}
    >
      {node}
      <span className="relative z-10 inline-flex items-center gap-[inherit]">{children}</span>
    </button>
  );
  return magnetic ? <Magnetic>{btn}</Magnetic> : btn;
});
