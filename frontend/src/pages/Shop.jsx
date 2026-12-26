import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ProductGrid } from '../components/products/ProductGrid';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { SORT_OPTIONS } from '../utils/constants';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'popularity';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rating = searchParams.get('rating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const discount = searchParams.get('discount') === 'true';
  const newArrival = searchParams.get('newArrival') === 'true';
  const page = Number(searchParams.get('page') || 1);

  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(
    async (append = false, pageToLoad = 1) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');

      try {
        const params = {
          sort,
          page: pageToLoad,
          limit: 12,
        };
        if (search) params.search = search;
        if (category) params.category = category;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (rating) params.rating = rating;
        if (inStock) params.inStock = 'true';
        if (discount) params.discount = 'true';
        if (newArrival) params.newArrival = 'true';

        const { data } = await api.get('/products', { params });
        setProducts((prev) =>
          append ? [...prev, ...(data.products || [])] : data.products || []
        );
        setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 12 });
      } catch (err) {
        setError(err.message || 'Could not load products.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [search, category, sort, minPrice, maxPrice, rating, inStock, discount, newArrival]
  );

  useEffect(() => {
    fetchProducts(false, page);
  }, [fetchProducts, page]);

  const updateParam = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === '' || val === null || val === undefined || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setMinInput('');
    setMaxInput('');
    setSearchParams({});
  };

  const applyPriceRange = (e) => {
    e.preventDefault();
    updateParam({ minPrice: minInput, maxPrice: maxInput });
  };

  const activeCategoryObj = categories.find((c) => c.slug === category);
  const activeFilterCount = [
    search,
    category,
    minPrice || maxPrice,
    rating,
    inStock,
    discount,
    newArrival,
  ].filter(Boolean).length;

  const pageTitle = activeCategoryObj
    ? activeCategoryObj.name
    : search
    ? `Results for "${search}"`
    : newArrival
    ? 'New Arrivals'
    : discount
    ? 'Special Offers'
    : 'All Products';

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-ink-primary">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="border-t border-line pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateParam({ category: '' })}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
              !category
                ? 'bg-brand-soft font-semibold text-brand'
                : 'text-ink-primary hover:bg-surface-muted'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParam({ category: cat.slug })}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                category === cat.slug
                  ? 'bg-brand-soft font-semibold text-brand'
                  : 'text-ink-primary hover:bg-surface-muted'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-ink-secondary tabular-nums">{cat.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <form onSubmit={applyPriceRange} className="border-t border-line pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Price Range ($)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            aria-label="Minimum price"
            className="input-field h-10 text-sm"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            aria-label="Maximum price"
            className="input-field h-10 text-sm"
          />
        </div>
        <SecondaryButton type="submit" size="sm" className="mt-2.5 w-full">
          Apply Price
        </SecondaryButton>
      </form>

      {/* Rating Filter */}
      <div className="border-t border-line pt-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Minimum Rating
        </h3>
        <div className="space-y-1.5">
          {[
            { value: '', label: 'Any rating' },
            { value: '4.5', label: '4.5★ & up' },
            { value: '4', label: '4.0★ & up' },
            { value: '3.5', label: '3.5★ & up' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateParam({ rating: opt.value })}
              className={`flex w-full items-center rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                rating === opt.value
                  ? 'bg-brand-soft font-semibold text-brand'
                  : 'text-ink-primary hover:bg-surface-muted'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Offers */}
      <div className="space-y-3 border-t border-line pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Availability &amp; Offers
        </h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-primary">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked })}
            className="h-4 w-4 rounded border-line-strong text-brand accent-brand"
          />
          In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-primary">
          <input
            type="checkbox"
            checked={discount}
            onChange={(e) => updateParam({ discount: e.target.checked })}
            className="h-4 w-4 rounded border-line-strong text-brand accent-brand"
          />
          On sale / discounted
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-primary">
          <input
            type="checkbox"
            checked={newArrival}
            onChange={(e) => updateParam({ newArrival: e.target.checked })}
            className="h-4 w-4 rounded border-line-strong text-brand accent-brand"
          />
          New arrivals only
        </label>
      </div>
    </div>
  );

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: activeCategoryObj ? '/shop' : undefined },
          ...(activeCategoryObj ? [{ label: activeCategoryObj.name }] : []),
        ]}
      />

      {/* Page Heading & Toolbar */}
      <div className="mt-5 flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-bold text-ink-primary sm:text-[38px]">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary tabular-nums">
            {loading
              ? 'Loading products...'
              : `${pagination.total} ${pagination.total === 1 ? 'product' : 'products'} found`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface-card px-4 text-sm font-semibold text-ink-primary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-brand px-1.5 py-0.5 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          <label className="flex items-center gap-2 text-sm text-ink-secondary">
            <span className="hidden sm:inline">Sort by</span>
            <select
              value={sort}
              onChange={(e) => updateParam({ sort: e.target.value })}
              aria-label="Sort products"
              className="select-field min-w-[175px]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {search && (
            <button
              type="button"
              onClick={() => updateParam({ search: '' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              Search: "{search}" <X className="h-3.5 w-3.5" />
            </button>
          )}
          {activeCategoryObj && (
            <button
              type="button"
              onClick={() => updateParam({ category: '' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              {activeCategoryObj.name} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={() => updateParam({ minPrice: '', maxPrice: '' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              Price: ${minPrice || '0'}–${maxPrice || 'Any'} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {rating && (
            <button
              type="button"
              onClick={() => updateParam({ rating: '' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              {rating}★ &amp; up <X className="h-3.5 w-3.5" />
            </button>
          )}
          {inStock && (
            <button
              type="button"
              onClick={() => updateParam({ inStock: false })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              In stock <X className="h-3.5 w-3.5" />
            </button>
          )}
          {discount && (
            <button
              type="button"
              onClick={() => updateParam({ discount: false })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              On sale <X className="h-3.5 w-3.5" />
            </button>
          )}
          {newArrival && (
            <button
              type="button"
              onClick={() => updateParam({ newArrival: false })}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-primary hover:border-brand"
            >
              New arrivals <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[248px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-[128px] rounded-2xl border border-line bg-surface-card p-5 shadow-card">
            {filterPanel}
          </div>
        </aside>

        {/* Product Grid */}
        <div>
          {error ? (
            <ErrorState message={error} onRetry={() => fetchProducts(false, page)} />
          ) : loading ? (
            <ProductGridSkeleton count={8} columns={4} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching products"
              description="Try loosening a price or rating filter, or search for another product name."
              actionLabel="Reset all filters"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <ProductGrid products={products} columns={4} />

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
                  <p className="text-sm text-ink-secondary tabular-nums">
                    Page {pagination.page} of {pagination.pages} ({pagination.total} items)
                  </p>
                  <div className="flex items-center gap-2">
                    <SecondaryButton
                      size="sm"
                      disabled={pagination.page <= 1}
                      onClick={() => {
                        updateParam({ page: pagination.page - 1 });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Previous
                    </SecondaryButton>
                    {pagination.page < pagination.pages && (
                      <PrimaryButton
                        size="sm"
                        loading={loadingMore}
                        onClick={() => fetchProducts(true, pagination.page + 1)}
                      >
                        Load More
                      </PrimaryButton>
                    )}
                    <SecondaryButton
                      size="sm"
                      disabled={pagination.page >= pagination.pages}
                      onClick={() => {
                        updateParam({ page: pagination.page + 1 });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Next
                    </SecondaryButton>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-ink-primary/40 backdrop-blur-[1px]"
          />
          <div className="absolute inset-y-0 right-0 flex w-[320px] max-w-[90vw] flex-col bg-surface-card shadow-modal">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="font-display text-lg font-bold">Filter Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanel}</div>
            <div className="border-t border-line p-4">
              <PrimaryButton className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                Show {pagination.total} Results
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
