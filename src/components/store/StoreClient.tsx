'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hero } from '@/components/store/Hero';
import { MarqueeTicker } from '@/components/store/MarqueeTicker';
import { CategoryFilter } from '@/components/store/CategoryFilter';
import { ProductCard } from '@/components/store/ProductCard';
import type { Product, Category } from '@/db/schema';
import { ArrowUpDown, ChevronDown, PackageOpen } from 'lucide-react';
import { SEARCH_EVENT, SEARCH_HANDOFF_KEY } from '@/components/store/CommandPalette';
import { SectionHeading } from '@/components/ui/SectionHeading';

interface StoreClientProps {
  initialProducts: (Product & { category?: Category | null })[];
  categories: Category[];
  totalDownloads: number;
}

export function StoreClient({
  initialProducts,
  categories,
  totalDownloads,
}: StoreClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'downloads' | 'name'>('newest');

  // Command palette (navbar) writes into the same search state
  useEffect(() => {
    const onSearch = (e: Event) => setSearchQuery(String((e as CustomEvent).detail ?? ''));
    window.addEventListener(SEARCH_EVENT, onSearch);
    try {
      const pending = sessionStorage.getItem(SEARCH_HANDOFF_KEY);
      if (pending) {
        sessionStorage.removeItem(SEARCH_HANDOFF_KEY);
        setSearchQuery(pending);
      }
    } catch {}
    return () => window.removeEventListener(SEARCH_EVENT, onSearch);
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by category
    if (selectedCategory) {
      result = result.filter((p) => p.category?.slug === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q)) ||
          p.fileType.toLowerCase().includes(q) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q))
      );
    }

    // Sort
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'downloads') {
      result.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <>
      {/* Hero Section */}
      <Hero
        totalProducts={initialProducts.length}
        totalDownloads={totalDownloads}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Infinite Cybernetic Marquee Ticker */}
      <MarqueeTicker />

      {/* Main Catalog View */}
      <section className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8" id="featured">
        <SectionHeading
          eyebrow="The Vault"
          title={
            <>
              Browse the <span className="text-lime">artifacts</span>
            </>
          }
          description="Curated tools, kits and assets — every file verified and one click from your drive."
          className="mb-10"
        />

        {/* Filter and Sort Toolbar */}
        <div className="relative mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          {/* Sort Selector */}
          <div className="flex shrink-0 items-center gap-2 self-end md:self-auto">
            <label htmlFor="sort-by" className="label-mono flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-lime" />
              <span>Sort</span>
            </label>
            <div className="relative">
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-bg-1/80 pl-4 pr-10 font-mono text-xs text-txt-0 backdrop-blur-md transition-colors hover:border-line-strong focus:border-lime/70 focus:outline-none focus:ring-2 focus:ring-lime/20"
              >
                <option value="newest">Newest First</option>
                <option value="downloads">Most Downloaded</option>
                <option value="name">Alphabetical</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-txt-2" />
            </div>
          </div>
        </div>

        {/* Animated Section Hairline (scaleX: 0 -> 1) */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 h-px origin-left bg-gradient-to-r from-lime/50 via-line-strong to-transparent"
        />

        {/* Results Count & Quick Reset */}
        <div className="mb-8 flex items-center justify-between font-mono text-xs text-txt-2" aria-live="polite">
          <span>
            Displaying <strong className="font-semibold text-lime">{filteredProducts.length}</strong> of{' '}
            {initialProducts.length} artifacts
          </span>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="flex items-center gap-1 text-txt-1 underline-offset-4 transition-colors hover:text-lime hover:underline"
            >
              Reset category filter
            </button>
          )}
        </div>

        {/* Products Grid with Layout Animation */}
        {filteredProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel border-gradient mx-auto max-w-md rounded-2xl p-10 text-center"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-bg-2 text-lime shadow-lime-sm">
              <PackageOpen className="h-7 w-7" />
            </div>
            <h3 className="mb-2 font-heading text-xl font-semibold text-txt-0">No matching artifacts</h3>
            <p className="mb-6 text-sm leading-relaxed text-txt-1">
              No digital products match your current search and taxonomy filter criteria.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="inline-flex h-10 items-center rounded-full bg-lime px-5 text-xs font-semibold uppercase tracking-wider text-bg-0 shadow-[0_8px_30px_-6px_rgb(var(--lime)/0.6)] transition-shadow hover:shadow-[0_10px_40px_-4px_rgb(var(--lime)/0.85)]"
            >
              Reset Filters
            </button>
          </motion.div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            <AnimatePresence initial={false}>
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={product.category}
                  index={idx}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </section>
    </>
  );
}
