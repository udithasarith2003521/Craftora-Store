'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Cpu, DownloadCloud, Search, ShieldCheck, X } from 'lucide-react';
import { HeroVisual } from '@/components/store/HeroVisual';
import { CountUp } from '@/components/ui/CountUp';
import { TiltCard } from '@/components/store/TiltCard';

interface HeroProps {
  totalProducts: number;
  totalDownloads: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const LINE_1 = ['DIGITAL', 'ARTIFACTS', 'FOR', 'THE'];

function Word({ children, delay, reduce }: { children: React.ReactNode; delay: number; reduce: boolean }) {
  return (
    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
      <motion.span
        className="inline-block"
        initial={reduce ? { opacity: 0 } : { y: '110%', rotateX: -40, opacity: 0 }}
        animate={{ y: '0%', rotateX: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero({ totalProducts, totalDownloads, searchQuery, onSearchChange }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  const stats = [
    {
      icon: Cpu,
      label: 'Verified Assets',
      node: <CountUp value={totalProducts} suffix={totalProducts > 0 ? '+' : ''} />,
    },
    {
      icon: DownloadCloud,
      label: 'Total Downloads',
      node: <CountUp value={totalDownloads} />,
    },
    {
      icon: ShieldCheck,
      label: 'Direct Links',
      node: <CountUp value={100} suffix="%" />,
    },
  ];

  return (
    <section ref={containerRef} className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6 lg:px-8">
        {/* 3D centrepiece — behind text on mobile, right column on desktop */}
        <HeroVisual className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-40 sm:h-[520px] lg:pointer-events-auto lg:relative lg:order-2 lg:h-[600px] lg:opacity-100" />

        <motion.div
          style={reduce ? undefined : { y: textY, opacity: fade }}
          className="relative z-10 text-center lg:order-1 lg:text-left"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-line bg-bg-1/70 py-1.5 pl-1.5 pr-4 backdrop-blur-md"
          >
            <span className="rounded-full bg-lime px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-bg-0">
              New
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-txt-1">
              Next-gen digital distribution
            </span>
          </motion.div>

          <h1
            className="font-heading text-[2.6rem] font-bold leading-[0.95] tracking-tightest text-txt-0 sm:text-6xl lg:text-[5.2rem]"
            style={{ perspective: 600 }}
          >
            <span className="sr-only">Digital artifacts for the cybernetic age</span>
            <span aria-hidden>
              {LINE_1.map((w, i) => (
                <span key={w}>
                  <Word delay={0.1 + i * 0.08} reduce={reduce}>
                    {w}
                  </Word>{' '}
                </span>
              ))}
              <br />
              <Word delay={0.45} reduce={reduce}>
                <span className="text-lime-sweep">CYBERNETIC</span>
              </Word>{' '}
              <Word delay={0.53} reduce={reduce}>
                <span className="text-lime-sweep">AGE</span>
              </Word>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.65 }}
            className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-txt-1 sm:text-lg lg:mx-0"
          >
            Discover high-performance software utilities, game assets, developer libraries, and cyber UI kits.
            Instantly accessible with one-click direct downloads.
          </motion.p>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}
            className="group relative mx-auto mt-9 max-w-xl lg:mx-0"
          >
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-lime/0 via-lime/40 to-lime/0 opacity-0 blur-md transition-opacity duration-500 group-focus-within:opacity-100" />
            <div className="glass-panel relative flex items-center rounded-2xl">
              <Search className="pointer-events-none absolute left-5 h-5 w-5 text-txt-2 transition-colors group-focus-within:text-lime" />
              <label htmlFor="store-search" className="sr-only">
                Search products
              </label>
              <input
                id="store-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search assets, tools, templates, or formats…"
                className="h-16 w-full rounded-2xl bg-transparent pl-14 pr-24 text-[15px] text-txt-0 placeholder:text-txt-2 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-4 inline-flex items-center gap-1 rounded-full border border-line bg-bg-2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-txt-1 hover:text-lime"
                >
                  <X className="h-3 w-3" /> Clear
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-4 hidden rounded-md border border-line bg-bg-0 px-2 py-1 font-mono text-[10px] text-txt-2 sm:block">
                  press <span className="text-lime">/</span>
                </kbd>
              )}
            </div>
          </motion.div>

          {/* Stats — 3D glass cards with count-up */}
          <div className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-3 sm:gap-4 lg:mx-0">
            {stats.map(({ icon: Icon, label, node }, i) => (
              <motion.div
                key={label}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, rotateX: 25 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.85 + i * 0.1 }}
                style={{ transformPerspective: 800 }}
              >
                <TiltCard max={10} className="rounded-2xl">
                  <div className="glass-panel border-gradient rounded-2xl px-3 py-4 text-left sm:px-5 sm:py-5">
                    <Icon className="mb-3 h-4 w-4 text-lime" />
                    <div className="font-heading text-2xl font-semibold tracking-tight text-txt-0 sm:text-3xl">
                      {node}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-txt-2 sm:text-[10px]">
                      {label}
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
