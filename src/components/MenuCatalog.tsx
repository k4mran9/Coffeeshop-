import { Plus, Search, Star } from 'lucide-react';
import type { Product } from '../types/commerce';
import { formatCurrency } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface MenuCatalogProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  activeCategory: string;
  searchQuery: string;
  sortBy: string;
  addingProductId: string | null;
  onCategoryChange: (category: string) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onRetry: () => void;
}

const CATEGORIES = ['All', 'Espresso Bar', 'Single Origin', 'Bakery'];

export function MenuCatalog({
  products,
  loading,
  error,
  activeCategory,
  searchQuery,
  sortBy,
  addingProductId,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onQuickAdd,
  onSelectProduct,
  onRetry,
}: MenuCatalogProps) {
  return (
    <section id="menu" className="py-20 lg:py-24 bg-[#FAF8F5]">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Heading & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] [text-wrap:balance]">
              Our menu
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="catalog-search" className="sr-only">
                Search coffee menu
              </label>
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search espresso, origin, notes"
                className="w-full sm:w-72 pl-10 pr-4 py-2 text-sm bg-white border border-[#DED5CA] rounded-full text-[#1C1917] placeholder:text-[#8C8279]"
              />
            </div>

            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-full text-[#1C1917]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter menu by category"
          className="mt-6 flex flex-wrap items-center gap-1.5 bg-[#EFEAE2] p-1 rounded-full w-fit"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#575049] hover:text-[#1C1917]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Error State */}
        {error && (
          <div
            role="alert"
            className="mt-10 p-6 rounded-lg bg-white border border-[#E7DFD6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm font-semibold text-[#1C1917]">
                We couldn’t load the menu
              </p>
              <p className="text-sm text-[#575049] mt-1">{error}</p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-md bg-[#1C1917] text-white text-sm font-medium hover:bg-[#2C241E] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && !error && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-lg border border-[#E7DFD6] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EAE3DA]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[#EAE3DA] rounded" />
                  <div className="h-5 w-40 bg-[#EAE3DA] rounded" />
                  <div className="h-4 w-full bg-[#EAE3DA] rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Search Result State */}
        {!loading && !error && products.length === 0 && (
          <div className="mt-10 p-12 text-center bg-white rounded-lg border border-[#E7DFD6]">
            <p className="font-display text-xl text-[#1C1917]">
              No menu items match your search
            </p>
            <p className="text-sm text-[#575049] mt-2">
              Try clearing your filter or searching for Espresso, Latte, or Yirgacheffe.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('All');
                onSearchChange('');
              }}
              className="mt-5 px-4 py-2 rounded-md bg-[#1C1917] text-white text-sm font-medium hover:bg-[#2C241E] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Uniform 3-Column Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div
            data-testid="catalog-grid"
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {products.map((product) => {
              const outOfStock = product.stock <= 0;
              const isAdding = addingProductId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-2xl border border-[#EEE9E2] overflow-hidden flex flex-col transition-all duration-200 hover:shadow-md"
                >
                  {/* 4:3 Product Image Button */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`View details for ${product.name}`}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#F3EEE8] text-left cursor-pointer"
                  >
                    <ResilientImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Uniform Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6F4E37]">
                      <span>{product.category}</span>
                      <span className="inline-flex items-center gap-1 text-[#575049] tabular-nums">
                        <Star
                          className="w-3.5 h-3.5 fill-[#C59B27] text-[#C59B27]"
                          aria-hidden="true"
                        />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-[#1C1917]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-[#6F4E37] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>
                      <span className="text-[15px] font-semibold text-[#1C1917] tabular-nums shrink-0">
                        {formatCurrency(product.price)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#575049] leading-relaxed line-clamp-2 flex-1">
                      {product.shortDescription}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span
                        className={`text-xs tabular-nums ${
                          outOfStock
                            ? 'text-red-700 font-medium'
                            : product.stock <= 10
                              ? 'text-[#9A6700] font-medium'
                              : 'text-[#6B635B]'
                        }`}
                      >
                        {outOfStock
                          ? 'Out of stock'
                          : product.stock <= 10
                            ? `Only ${product.stock} left`
                            : product.origin}
                      </span>

                      <button
                        type="button"
                        disabled={outOfStock || isAdding}
                        onClick={() => onQuickAdd(product)}
                        aria-label={`Add ${product.name} to bag`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1C1917] hover:bg-[#3A2B22] disabled:bg-[#CFC7BE] text-white text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isAdding ? 'Adding...' : 'Add'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
