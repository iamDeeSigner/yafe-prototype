'use client';

import { useState, useMemo } from 'react';
import { products, categories, getProductsByCategory } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import { useApp } from '@/context/AppContext';

type SortOption = 'newest' | 'price-asc' | 'price-desc';

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const { wishlist, toggleWishlist: globalToggleWishlist, fitProfile } = useApp();

  const filteredAndSortedProducts = useMemo(() => {
    let filtered =
      selectedCategory === 'All'
        ? [...products]
        : getProductsByCategory(selectedCategory as (typeof categories)[number]);

    switch (sortBy) {
      case 'price-asc':
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }
    return filtered;
  }, [selectedCategory, sortBy]);

  const userSize = fitProfile.isComplete ? fitProfile.baseSize : null;

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-340 px-5 pb-24 pt-8 sm:px-10 sm:pt-12">
        <p className="eyebrow">Drop 01 · New desk</p>
        <h1 className="mt-4 font-serif text-[clamp(40px,5vw,72px)] leading-[1.03] tracking-[-0.015em]">
          Shop <em className="text-cobalt">the drop</em>
        </h1>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.5] text-muted">
          {userSize
            ? <>Your size, <span className="text-ink">{userSize}</span>, shows on every piece. Read each fit note before you choose.</>
            : <>Every piece has a fit note. Take the fit quiz and your size shows on each one.</>}
        </p>

        {/* Filters */}
        <div className="mt-10 flex flex-wrap items-center gap-3 border-y border-line py-4">
          <div role="group" aria-label="Filter by type" className="hide-scrollbar flex gap-2 overflow-x-auto">
            {['All', ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`h-10 whitespace-nowrap rounded-full px-4 text-[14px] transition-colors ${
                  selectedCategory === cat ? 'bg-ink text-paper' : 'text-ink ring-1 ring-ink/15 hover:ring-ink/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <label className="ml-auto flex items-center gap-2 text-[14px] text-muted">
            Sort
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 cursor-pointer rounded-full bg-transparent px-3 text-[14px] text-ink ring-1 ring-ink/15"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>
        <p className="mt-4 text-[14px] text-muted" aria-live="polite">
          {filteredAndSortedProducts.length} {filteredAndSortedProducts.length === 1 ? 'piece' : 'pieces'}
        </p>

        {/* Grid */}
        <ul className="stagger-children mt-6 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {filteredAndSortedProducts.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                yourSize={userSize}
                saved={wishlist.has(product.id)}
                onToggleSaved={() => globalToggleWishlist(product.id)}
              />
            </li>
          ))}
        </ul>

        {filteredAndSortedProducts.length === 0 && (
          <p className="py-20 text-center text-[17px] text-muted">Nothing in this category yet. The next drop is coming.</p>
        )}
      </div>
    </div>
  );
}
