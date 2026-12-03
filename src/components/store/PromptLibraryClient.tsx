'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpDown, ChevronDown, Search, SearchX, X } from 'lucide-react';
import { PromptCard } from '@/components/store/PromptCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PROMPT_TYPE_LABELS } from '@/lib/prompts';
import type { Prompt } from '@/db/schema';

interface PromptLibraryClientProps {
  prompts: Prompt[];
}

const TYPE_FILTERS = [
  { value: null, label: 'All Prompts' },
  ...Object.entries(PROMPT_TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

export function PromptLibraryClient({ prompts }: PromptLibraryClientProps) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'name'>('newest');

  // Hide type tabs that have no prompts yet (except "All")
  const availableFilters = TYPE_FILTERS.filter(
    (f) => f.value === null || prompts.some((p) => p.type === f.value)
  );

  const filtered = useMemo(() => {
    let result = [...prompts];
    if (type) result = result.filter((p) => p.type === type);
    const q = query.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.prompt.toLowerCase().includes(q) ||
          (p.aiTool || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'popular') {
      result.sort((a, b) => (b.copyCount || 0) - (a.copyCount || 0));
    } else {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }
    return result;
  }, [prompts, type, query, sortBy]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16 lg:px-8">
      <SectionHeading
        as="h1"
        eyebrow="Prompt Library"
        title={
          <>
            Prompts from the <span className="text-lime">tutorials</span>
          </>
        }
        description="Every prompt shown in the Craftora video tutorials — image generation, image editing and video generation. Copy one, paste it into your AI tool, and make it your own."
        className="mb-10"
      />

      {/* Search */}
      <div className="relative mb-5 max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-lime" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search prompts, tools or tags..."
          aria-label="Search prompts"
          className="h-12 w-full rounded-full border border-line bg-bg-1/80 pl-11 pr-11 text-sm text-txt-0 backdrop-blur-md transition-[border-color,box-shadow] placeholder:text-txt-2 hover:border-line-strong focus:border-lime/70 focus:outline-none focus:ring-2 focus:ring-lime/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-txt-2 hover:text-lime"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters + sort */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div
          role="tablist"
          aria-label="Filter by prompt type"
          className="-mx-4 flex items-center overflow-x-auto px-4 py-1 scrollbar-none sm:mx-0 sm:px-0"
        >
          <div className="flex items-center gap-1 rounded-full border border-line bg-bg-1/70 p-1 backdrop-blur-md">
            {availableFilters.map((f) => {
              const selected = type === f.value;
              return (
                <button
                  key={f.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setType(f.value)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime ${
                    selected ? 'text-bg-0' : 'text-txt-1 hover:text-txt-0'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="activePromptTypePill"
                      className="absolute inset-0 rounded-full bg-lime shadow-[0_0_24px_-2px_rgb(var(--lime)/0.7)]"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end md:self-auto">
          <label htmlFor="prompt-sort" className="label-mono flex items-center gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-lime" />
            <span>Sort</span>
          </label>
          <div className="relative">
            <select
              id="prompt-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-bg-1/80 pl-4 pr-10 font-mono text-xs text-txt-0 backdrop-blur-md transition-colors hover:border-line-strong focus:border-lime/70 focus:outline-none focus:ring-2 focus:ring-lime/20"
            >
              <option value="newest">Newest First</option>
              <option value="popular">Most Copied</option>
              <option value="name">Alphabetical</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-txt-2" />
          </div>
        </div>
      </div>

      <div className="mb-8 h-px bg-gradient-to-r from-lime/50 via-line-strong to-transparent" />

      <div className="mb-6 font-mono text-xs text-txt-2" aria-live="polite">
        Showing <strong className="font-semibold text-lime">{filtered.length}</strong> of {prompts.length} prompts
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel border-gradient mx-auto max-w-md rounded-2xl p-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-bg-2 text-lime shadow-lime-sm">
            <SearchX className="h-7 w-7" />
          </div>
          <h2 className="mb-2 font-heading text-xl font-semibold text-txt-0">
            {prompts.length === 0 ? 'Prompts coming soon' : 'No matching prompts'}
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-txt-1">
            {prompts.length === 0
              ? 'New prompts are added with every tutorial. Check back soon.'
              : 'Try a different search word or prompt type.'}
          </p>
          {prompts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setType(null);
              }}
              className="inline-flex h-10 items-center rounded-full bg-lime px-5 text-xs font-semibold uppercase tracking-wider text-bg-0"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          <AnimatePresence initial={false}>
            {filtered.map((p, idx) => (
              <PromptCard key={p.id} prompt={p} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
