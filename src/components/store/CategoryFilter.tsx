'use client';

import { motion } from 'framer-motion';
import type { Category } from '@/db/schema';
import { Magnetic } from '@/components/ui/Magnetic';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const allItems = [
    { id: 'all', name: 'All Artifacts', slug: null },
    ...categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
  ];

  return (
    <div
      id="categories"
      role="tablist"
      aria-label="Filter by category"
      className="-mx-4 flex scroll-mt-28 items-center gap-1.5 overflow-x-auto px-4 py-2 scrollbar-none sm:mx-0 sm:px-0"
    >
      <div className="flex items-center gap-1 rounded-full border border-line bg-bg-1/70 p-1 backdrop-blur-md">
        {allItems.map((item) => {
          const isSelected = selectedCategory === item.slug;
          return (
            <Magnetic key={item.id} strength={6}>
              <button
                onClick={() => onSelectCategory(item.slug)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`relative whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-lime ${
                  isSelected ? 'text-bg-0' : 'text-txt-1 hover:text-txt-0'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="activeCategoryPill"
                    className="absolute inset-0 rounded-full bg-lime shadow-[0_0_24px_-2px_rgb(var(--lime)/0.7)]"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{item.name}</span>
              </button>
            </Magnetic>
          );
        })}
      </div>
    </div>
  );
}
