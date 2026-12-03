'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Layers, ShieldCheck, Zap, Download } from 'lucide-react';

export function Footer() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.footer
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative mt-auto overflow-hidden border-t border-line bg-bg-1/80 backdrop-blur-xl"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
      <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-lime/[0.06] blur-[100px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-0 ring-1 ring-lime/40 shadow-lime-sm">
                <Layers className="h-4 w-4 text-lime" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight text-txt-0 transition-colors group-hover:text-lime">
                CRAFTORA<span className="text-lime">.</span>STORE
              </span>
            </Link>
            <p className="text-txt-1 text-sm max-w-md leading-relaxed">
              Curated repository of futuristic digital assets, software utilities, 3D components, and developer kits. Direct download, zero registration required.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-txt-2 font-mono">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-lime" /> Malware Scanned
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-lime" /> High-Speed CDN
              </span>
              <span className="flex items-center gap-1.5">
                <Download className="w-4 h-4 text-lime" /> 100% Direct Links
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="label-mono mb-4">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-txt-1">
              <li>
                <Link href="/" className="hover:text-lime transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <a href="/#categories" className="hover:text-lime transition-colors">
                  Categories
                </a>
              </li>
              <li>
                <a href="/#featured" className="hover:text-lime transition-colors">
                  Popular Downloads
                </a>
              </li>
              <li>
                <Link href="/prompts" className="hover:text-lime transition-colors">
                  Prompt Library
                </Link>
              </li>
            </ul>
          </div>

          {/* System Info */}
          <div>
            <h4 className="label-mono mb-4">
              Network Status
            </h4>
            <div className="space-y-2 text-xs font-mono text-txt-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-lime shadow-lime-sm motion-safe:animate-pulse" />
                <span>All Systems Operational</span>
              </div>
              <p className="text-txt-2">Storage: Vercel Edge Blob</p>
              <p className="text-txt-2">Database: Neon Serverless</p>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="pointer-events-none mb-8 select-none bg-gradient-to-b from-txt-0/[0.07] to-transparent bg-clip-text text-center font-heading text-[18vw] font-bold leading-none tracking-tightest text-transparent lg:text-[13rem]"
        >
          CRAFTORA
        </div>

        <div className="pt-8 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-txt-2 font-mono">
          <p>© {new Date().getFullYear()} Craftora Store. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Designed for digital creators with electric precision.
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
