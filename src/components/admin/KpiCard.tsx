'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CountUp } from '@/components/ui/CountUp';

interface KpiCardProps {
  label: string;
  icon: React.ReactNode;
  /** numeric value to count up to; or pass `display` for pre-formatted text */
  value?: number;
  display?: string;
  accent?: boolean;
  footer?: React.ReactNode;
  /** small series for the micro chart */
  spark?: number[];
  index?: number;
}

function Sparkline({ data, accent }: { data: number[]; accent?: boolean }) {
  const reduce = useReducedMotion();
  const id = `spark-${useId().replace(/:/g, '')}`;
  if (data.length < 2) return <div className="h-10" />;
  const w = 120;
  const h = 40;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - 4 - ((v - min) / (max - min || 1)) * (h - 8),
  ]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w} ${h} L0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-10 w-full" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'rgb(var(--lime))', stopOpacity: accent ? 0.35 : 0.18 }} />
          <stop offset="1" style={{ stopColor: 'rgb(var(--lime))', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <motion.path
        d={line}
        fill="none"
        style={{ stroke: accent ? 'rgb(var(--lime))' : 'rgb(var(--txt-1))' }}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      />
    </svg>
  );
}

export function KpiCard({ label, icon, value, display, accent, footer, spark = [], index = 0 }: KpiCardProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index * 0.07 }}
      className={`${accent ? 'glass-panel-lime' : 'glass-panel'} relative overflow-hidden rounded-2xl p-5`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="label-mono">{label}</span>
        <span className={`rounded-lg border border-line bg-bg-2 p-1.5 ${accent ? 'text-lime' : 'text-txt-1'}`}>{icon}</span>
      </div>
      <div className={`font-heading text-3xl font-semibold tracking-tight ${accent ? 'text-lime' : 'text-txt-0'}`}>
        {typeof value === 'number' ? <CountUp value={value} /> : display}
      </div>
      <div className="mt-3">
        <Sparkline data={spark} accent={accent} />
      </div>
      {footer && <div className="mt-2 font-mono text-[11px] text-txt-2">{footer}</div>}
    </motion.div>
  );
}
