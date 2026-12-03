'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Layers, Search } from 'lucide-react';
import { CommandPalette } from '@/components/store/CommandPalette';
import { Magnetic } from '@/components/ui/Magnetic';

interface NavbarProps {
  onSearchClick?: () => void;
}

const NAV_LINKS = [
  { name: 'Store', href: '/' },
  { name: 'Categories', href: '/#categories' },
  { name: 'Featured', href: '/#featured' },
  { name: 'Prompts', href: '/prompts' },
];

export function Navbar({ onSearchClick }: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const { scrollY, scrollYProgress } = useScroll();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setIsScrolled(latest > 24);
    });
  }, [scrollY]);

  const handleSearchAction = () => {
    if (onSearchClick) onSearchClick();
    else setPaletteOpen(true);
  };

  // Global '/' (and Ctrl/⌘+K) shortcut opens search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        if (onSearchClick) onSearchClick();
        else setPaletteOpen(true);
      } else if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSearchClick, mobileMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6 lg:px-8">
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`glass-panel border-gradient relative mx-auto rounded-full transition-[max-width,padding,background-color,box-shadow] duration-500 ease-expo ${
          isScrolled
            ? 'max-w-4xl py-1.5 shadow-[0_18px_50px_-10px_rgb(0_0_0/0.9),0_0_0_1px_rgb(var(--lime)/0.12)]'
            : 'max-w-7xl py-2.5'
        }`}
      >
        <div className="flex items-center justify-between pl-3 pr-2 sm:pl-4">
          {/* Brand */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-full p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
          >
            <span
              className={`relative flex items-center justify-center rounded-full bg-bg-0 ring-1 ring-lime/40 shadow-lime-sm transition-all duration-500 ${
                isScrolled ? 'h-8 w-8' : 'h-9 w-9'
              }`}
            >
              <Layers className="h-4 w-4 text-lime transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[15px] font-bold tracking-tight text-txt-0 sm:text-base">
                CRAFTORA<span className="text-lime">.</span>STORE
              </span>
              <span
                className={`font-mono text-[9px] uppercase tracking-[0.22em] text-txt-2 transition-all duration-300 ${
                  isScrolled ? 'mt-0 h-0 opacity-0' : 'mt-1 h-3 opacity-100'
                }`}
              >
                Digital Artifacts
              </span>
            </span>
          </Link>

          {/* Desktop nav with sliding hover pill */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-0.5 md:flex"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onMouseEnter={() => setHoveredNav(item.name)}
                onFocus={() => setHoveredNav(item.name)}
                className="relative rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider text-txt-1 transition-colors hover:text-txt-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              >
                {hoveredNav === item.name && (
                  <motion.span
                    layoutId="navPill"
                    className="absolute inset-0 rounded-full bg-bg-3/90 ring-1 ring-line-strong"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{item.name}</span>
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSearchAction}
              type="button"
              className="flex h-9 items-center gap-2 rounded-full border border-line bg-bg-2/70 pl-3 pr-1.5 text-xs text-txt-1 transition-colors hover:border-line-strong hover:text-txt-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              title="Search products (Press /)"
              aria-label="Search products"
            >
              <Search className="h-3.5 w-3.5 text-lime" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="ml-1 rounded-full border border-line bg-bg-0 px-2 py-0.5 font-mono text-[10px] font-semibold text-lime">
                /
              </kbd>
            </button>

            <Magnetic className="hidden sm:inline-flex">
              <Link
                href="/#featured"
                className="group/btn relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full bg-lime px-4 text-xs font-semibold uppercase tracking-wide text-bg-0 shadow-[0_6px_24px_-6px_rgb(var(--lime)/0.7)] transition-shadow hover:shadow-[0_8px_34px_-4px_rgb(var(--lime)/0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-bg-0"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />
                <span className="relative z-10">Browse</span>
                <ArrowUpRight className="relative z-10 h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
              </Link>
            </Magnetic>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-full p-2 text-txt-1 hover:text-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime md:hidden"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              <div className="relative flex h-4 w-5 flex-col items-center justify-between">
                <span className={`h-0.5 w-5 rounded-full bg-txt-0 transition-all duration-300 ${mobileMenuOpen ? 'translate-y-[7px] rotate-45 bg-lime' : ''}`} />
                <span className={`h-0.5 w-5 rounded-full bg-txt-0 transition-all duration-200 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
                <span className={`h-0.5 w-5 rounded-full bg-txt-0 transition-all duration-300 ${mobileMenuOpen ? '-translate-y-[7px] -rotate-45 bg-lime' : ''}`} />
              </div>
            </button>
          </div>
        </div>

        {/* scroll progress hairline */}
        <motion.div
          aria-hidden
          className="absolute bottom-0 left-6 right-6 h-px origin-left bg-gradient-to-r from-transparent via-lime to-transparent"
          style={{ scaleX: scrollYProgress }}
        />
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="glass-panel mx-auto mt-2 max-w-7xl space-y-2 rounded-2xl p-4 md:hidden"
          >
            {NAV_LINKS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-3 font-heading text-lg text-txt-0 transition-colors hover:bg-bg-3 hover:text-lime"
                >
                  {item.name}
                  <ArrowUpRight className="h-4 w-4 text-txt-2" />
                </Link>
              </motion.div>
            ))}

            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSearchAction();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-bg-2 py-3 text-sm text-txt-0"
              >
                <Search className="h-4 w-4 text-lime" />
                <span>Search products</span>
              </button>
              <Link
                href="/#featured"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime py-3 text-sm font-semibold uppercase tracking-wider text-bg-0"
              >
                Browse assets
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
