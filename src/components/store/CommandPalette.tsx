'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Command } from 'cmdk';
import { ArrowRight, CornerDownLeft, LayoutGrid, Search, Sparkles, Store, Wand2 } from 'lucide-react';

/** Event name StoreClient listens to (keeps search state inside StoreClient). */
export const SEARCH_EVENT = 'craftora:search';
/** sessionStorage key used to hand a query to the home page from other routes. */
export const SEARCH_HANDOFF_KEY = 'craftora:pending-search';

const LINKS = [
  { name: 'Store', href: '/', icon: Store },
  { name: 'Categories', href: '/#categories', icon: LayoutGrid },
  { name: 'Featured', href: '/#featured', icon: Sparkles },
  { name: 'Prompt Library', href: '/prompts', icon: Wand2 },
];

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [query, setQuery] = useState('');
  const returnFocus = useRef<HTMLElement | null>(null);

  // seed with whatever is already in the hero search, remember focus
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    const hero = document.getElementById('store-search') as HTMLInputElement | null;
    setQuery(hero?.value ?? '');
    return () => returnFocus.current?.focus?.();
  }, [open]);

  const pushQuery = (q: string) => {
    if (isHome) window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: q }));
  };

  const submit = () => {
    onOpenChange(false);
    if (isHome) {
      pushQuery(query);
      document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      try {
        sessionStorage.setItem(SEARCH_HANDOFF_KEY, query);
      } catch {}
      router.push('/#featured');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Craftora"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-lime border-gradient relative w-full max-w-xl overflow-hidden rounded-2xl"
          >
            <Command
              shouldFilter={false}
              loop
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  onOpenChange(false);
                }
              }}
            >
              <div className="flex items-center gap-3 border-b border-line px-5">
                <Search className="h-5 w-5 shrink-0 text-lime" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={(v) => {
                    setQuery(v);
                    pushQuery(v);
                  }}
                  placeholder="Search assets, tools, templates, formats…"
                  className="h-16 w-full bg-transparent text-base text-txt-0 placeholder:text-txt-2 focus:outline-none"
                />
                <kbd className="hidden sm:inline rounded-md border border-line bg-bg-2 px-1.5 py-0.5 font-mono text-[10px] text-txt-2">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-[50vh] overflow-y-auto p-2">
                {query.trim() && (
                  <Command.Group
                    heading="Search"
                    className="[&_[cmdk-group-heading]]:label-mono [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2"
                  >
                    <Command.Item
                      value="__search"
                      onSelect={submit}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm text-txt-1 data-[selected=true]:bg-lime/10 data-[selected=true]:text-txt-0"
                    >
                      <Search className="h-4 w-4 text-lime" />
                      <span className="flex-1 truncate">
                        Show results for <span className="text-lime">“{query.trim()}”</span>
                      </span>
                      <CornerDownLeft className="h-3.5 w-3.5 text-txt-2" />
                    </Command.Item>
                  </Command.Group>
                )}

                <Command.Group
                  heading="Navigate"
                  className="[&_[cmdk-group-heading]]:label-mono [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2"
                >
                  {LINKS.map(({ name, href, icon: Icon }) => (
                    <Command.Item
                      key={href}
                      value={name}
                      onSelect={() => {
                        onOpenChange(false);
                        router.push(href);
                      }}
                      className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm text-txt-1 data-[selected=true]:bg-bg-3 data-[selected=true]:text-txt-0"
                    >
                      <Icon className="h-4 w-4 text-txt-2 group-data-[selected=true]:text-lime" />
                      <span className="flex-1">{name}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 group-data-[selected=true]:opacity-100" />
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>

              <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-txt-2">
                <span>↑↓ navigate · ↵ select</span>
                <span>
                  <span className="text-lime">/</span> or ⌘K to open
                </span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
