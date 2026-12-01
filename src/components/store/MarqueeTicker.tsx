'use client';

import { Zap, ShieldCheck, HardDrive, Sparkles, Terminal, Flame } from 'lucide-react';

const TICKER_ITEMS = [
  { icon: Zap, text: 'INSTANT DIRECT DOWNLOADS' },
  { icon: ShieldCheck, text: '100% VERIFIED ARTIFACTS' },
  { icon: HardDrive, text: 'GOOGLE DRIVE HIGH-SPEED CLOUD' },
  { icon: Sparkles, text: 'PREMIUM DIGITAL ASSETS' },
  { icon: Terminal, text: 'DEVELOPER UTILITIES & TOOLS' },
  { icon: Flame, text: 'ZERO DOWNLOAD BANDWIDTH LIMITS' },
];

/** Infinite marquee on a lime-edged glass strip. Pauses on hover/focus; static with reduced motion. */
export function MarqueeTicker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div className="relative px-3 sm:px-6 lg:px-8" style={{ perspective: 900 }}>
      <div
        className="marquee-track glass-panel relative mx-auto max-w-7xl overflow-hidden rounded-2xl py-4 [transform:rotateX(8deg)] shadow-[0_30px_60px_-30px_rgb(var(--lime)/0.35)]"
      >
        {/* lime edges */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-lime/30 to-transparent" />

        {/* fade masks */}
        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-bg-1 to-transparent sm:w-32" />
        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-bg-1 to-transparent sm:w-32" />

        <div
          className="flex w-max select-none items-center motion-safe:animate-marquee"
          style={{ ['--marquee-duration' as string]: '38s' }}
        >
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                aria-hidden={idx >= TICKER_ITEMS.length}
                className="flex items-center gap-3 px-6 font-mono text-xs font-medium uppercase tracking-[0.2em] text-txt-1 transition-colors hover:text-txt-0"
              >
                <Icon className="h-3.5 w-3.5 text-lime" />
                <span>{item.text}</span>
                <span className="ml-6 h-1 w-1 rotate-45 bg-lime/60" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
