import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATALOG, CATEGORY_TABS } from '../data/catalog';
import type { CategoryFilter, Product, RoastFilter } from '../types/shop';
import { EASE_EDITORIAL, SPRING_PILL } from '../utils/motion';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';

export interface CatalogSectionProps {
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
}

const ROAST_FILTERS: { id: RoastFilter; label: string }[] = [
  { id: 'all', label: 'All Roasts' },
  { id: 'Light', label: 'Light' },
  { id: 'Medium', label: 'Medium' },
  { id: 'Dark', label: 'Dark' },
];

function matchesQuery(product: Product, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;

  if (product.name.toLowerCase().includes(normalizedQuery)) return true;
  if (product.subtitle.toLowerCase().includes(normalizedQuery)) return true;

  if (product.kind === 'bean') {
    if (product.origin.toLowerCase().includes(normalizedQuery)) return true;
    if (
      product.tastingNotes.some((note) =>
        note.toLowerCase().includes(normalizedQuery)
      )
    ) {
      return true;
    }
  }

  if (product.kind === 'drink') {
    if (
      product.tastingNotes.some((note) =>
        note.toLowerCase().includes(normalizedQuery)
      )
    ) {
      return true;
    }
  }

  return false;
}

export function CatalogSection({
  products = CATALOG,
  onSelectProduct,
}: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [roastFilter, setRoastFilter] = useState<RoastFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalSelected, setInternalSelected] = useState<Product | null>(null);

  const showRoastFilters =
    activeCategory === 'all' || activeCategory === 'bean';

  const handleCategoryChange = (category: CategoryFilter) => {
    setActiveCategory(category);
    if (category !== 'all' && category !== 'bean') {
      setRoastFilter('all');
    }
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setRoastFilter('all');
    setSearchQuery('');
  };

  const handleSelectProduct = (product: Product) => {
    if (onSelectProduct) {
      onSelectProduct(product);
    } else {
      setInternalSelected(product);
    }
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      if (activeCategory !== 'all' && product.kind !== activeCategory) {
        return false;
      }

      if (showRoastFilters && roastFilter !== 'all') {
        if (product.kind !== 'bean' || product.roastLevel !== roastFilter) {
          return false;
        }
      }

      return matchesQuery(product, normalizedQuery);
    });
  }, [products, activeCategory, roastFilter, searchQuery, showRoastFilters]);

  return (
    <section
      id="catalog"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col gap-6 border-b border-[#DDD3C5] pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B85D3B]">
            Roastery &amp; Bar Menu
          </p>
          <h2 className="mt-2 font-display text-4xl tracking-tight text-[#231915] sm:text-5xl">
            Small-Lot Beans &amp; Daily Pours
          </h2>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E5D52]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search coffee, origins, or notes"
            placeholder="Search name, origin, or tasting notes..."
            className="w-full rounded-md border border-[#DDD3C5] bg-[#FAF7F2] py-2.5 pr-9 pl-10 text-sm text-[#231915] placeholder:text-[#6E5D52] focus:border-[#B85D3B] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#6E5D52] hover:text-[#231915]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Catalog categories"
          className="flex flex-wrap gap-2"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(tab.id)}
                className={`relative overflow-hidden rounded-md border px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                  isActive
                    ? 'border-[#B85D3B] bg-[#FAF7F2] text-[#FAF7F2]'
                    : 'border-[#DDD3C5] bg-[#FAF7F2] text-[#231915] hover:border-[#6E5D52]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="catalog-active-tab"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-md bg-[#B85D3B]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-[#6E5D52] tabular-nums">
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'offering' : 'offerings'}
        </p>
      </div>

      <AnimatePresence initial={false}>
        {showRoastFilters && (
          <motion.div
            key="roast-filters"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="overflow-hidden"
          >
            <div
              role="group"
              aria-label="Roast level"
              className="flex flex-wrap items-center gap-2 pt-4"
            >
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#6E5D52]">
                Roast Level:
              </span>
              {ROAST_FILTERS.map((roast) => {
                const isSelected = roastFilter === roast.id;
                return (
                  <button
                    key={roast.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setRoastFilter(roast.id)}
                    className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#231915] bg-[#231915] text-[#FAF7F2]'
                        : 'border-[#DDD3C5] bg-[#EDE4D5]/60 text-[#231915] hover:border-[#6E5D52]'
                    }`}
                  >
                    {roast.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {filteredProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
          className="mt-10 rounded-md border border-[#DDD3C5] bg-[#FAF7F2] px-6 py-16 text-center"
        >
          <p className="font-display text-3xl text-[#231915]">
            No offerings match your selection
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E5D52]">
            Try clearing your search keyword or returning to the full roastery
            and bar menu.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 rounded-md bg-[#B85D3B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF7F2] transition-colors hover:bg-[#9A492B]"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={handleSelectProduct}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {!onSelectProduct && (
        <ProductModal
          product={internalSelected}
          onClose={() => setInternalSelected(null)}
        />
      )}
    </section>
  );
}
