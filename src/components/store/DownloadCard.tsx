'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, ShieldCheck, Zap, FileBox, HardDrive, Calendar } from 'lucide-react';
import { formatBytes, formatDate } from '@/lib/utils';
import { Magnetic } from '@/components/ui/Magnetic';
import { useRipple } from '@/components/ui/GlowButton';
import type { Product, Category } from '@/db/schema';

interface DownloadCardProps {
  product: Product;
  category?: Category | null;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function DownloadCard({ product, category }: DownloadCardProps) {
  const reduce = useReducedMotion();
  const { spawn, node: ripple } = useRipple();
  const router = useRouter();
  const [downloads, setDownloads] = useState(product.downloadCount);

  // keep in sync when the server sends a fresh value (router.refresh)
  useEffect(() => setDownloads(product.downloadCount), [product.downloadCount]);

  const handleDownloadClick = () => {
    // show the new count immediately, then pull the real value from the DB
    setDownloads((n) => n + 1);
    window.setTimeout(() => router.refresh(), 2000);
  };

  const specs = [
    { icon: FileBox, label: 'Format', value: (product.fileType.split('/')[1] || product.fileType).toUpperCase() },
    { icon: HardDrive, label: 'File Size', value: formatBytes(product.fileSize) },
    { icon: Download, label: 'Total Downloads', value: downloads.toLocaleString(), accent: true },
    { icon: Calendar, label: 'Released', value: formatDate(product.createdAt) },
  ];

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="glass-panel border-gradient relative space-y-7 overflow-hidden rounded-2xl p-6 sm:p-8 lg:sticky lg:top-28"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-lime/10 blur-[80px]" />

      {/* Title & meta */}
      <div className="relative">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {category && (
            <span className="inline-flex items-center rounded-full border border-lime/40 bg-lime/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-lime">
              {category.name}
            </span>
          )}
          {product.version && (
            <span className="inline-flex items-center rounded-full border border-line bg-bg-2 px-2.5 py-1 font-mono text-[11px] text-txt-1">
              Build v{product.version}
            </span>
          )}
        </div>

        <h1 className="font-heading text-3xl font-bold leading-[1.05] tracking-display text-txt-0 sm:text-4xl">
          {product.title}
        </h1>
      </div>

      {/* Download CTA */}
      <Magnetic strength={6} className="w-full">
        <a
          href={`/api/download/${product.id}`}
          onPointerDown={spawn}
          onClick={handleDownloadClick}
          className="group/btn relative flex h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-lime px-6 font-heading text-base font-bold uppercase tracking-wider text-bg-0 shadow-[0_0_0_1px_rgb(var(--lime)),0_14px_44px_-10px_rgb(var(--lime)/0.8)] transition-shadow duration-500 hover:shadow-[0_0_0_1px_rgb(var(--lime)),0_18px_60px_-6px_rgb(var(--lime)/0.95)] focus:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-4 focus-visible:ring-offset-bg-1"
        >
          {ripple}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
          <Download className="relative z-10 h-5 w-5 transition-transform group-hover/btn:translate-y-0.5" />
          <span className="relative z-10">Download Package Now</span>
        </a>
      </Magnetic>

      {/* Trust row */}
      <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-txt-1">
        <span className="flex items-center gap-2 rounded-xl border border-line bg-bg-2/60 px-3 py-2.5">
          <ShieldCheck className="h-4 w-4 text-lime" /> Clean & Verified
        </span>
        <span className="flex items-center gap-2 rounded-xl border border-line bg-bg-2/60 px-3 py-2.5">
          <Zap className="h-4 w-4 text-lime" /> Instant CDN Link
        </span>
      </div>

      {/* Animated spec list */}
      <dl className="border-t border-line pt-2">
        {specs.map(({ icon: Icon, label, value, accent }, i) => (
          <motion.div
            key={label}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.25 + i * 0.08 }}
            className="flex items-center justify-between border-b border-line py-3.5 last:border-b-0"
          >
            <dt className="flex items-center gap-3 font-mono text-xs text-txt-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-bg-2 text-txt-1">
                <Icon className="h-3.5 w-3.5" />
              </span>
              {label}
            </dt>
            <dd className={`font-mono text-sm font-semibold ${accent ? 'text-lime' : 'text-txt-0'}`}>{value}</dd>
          </motion.div>
        ))}
      </dl>
    </motion.div>
  );
}
