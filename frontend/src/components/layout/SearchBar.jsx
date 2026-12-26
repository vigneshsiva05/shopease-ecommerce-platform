import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { formatCurrency, handleImageError } from '../../utils/formatters';

export const SearchBar = ({
  className = '',
  placeholder = 'Search products, brands, categories...',
  autoFocus = false,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions({ products: [], categories: [] });
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products/suggestions', {
          params: { q: trimmed },
        });
        setSuggestions({
          products: data.products || [],
          categories: data.categories || [],
        });
        setOpen(true);
      } catch {
        setSuggestions({ products: [], categories: [] });
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    onNavigate?.();
    if (trimmed) {
      navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const hasResults = suggestions.products.length > 0 || suggestions.categories.length > 0;

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-secondary"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length >= 2) setOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length >= 2 && hasResults) setOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Search products"
          className="h-10 w-full rounded-lg border border-line bg-surface-subtle pl-10 pr-9 text-sm text-ink-primary placeholder:text-ink-secondary/80 transition-colors hover:border-line-strong focus:border-brand focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-brand/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions({ products: [], categories: [] });
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-muted hover:text-ink-primary"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface-card shadow-dropdown">
          {loading ? (
            <div className="px-4 py-5 text-center text-xs text-ink-secondary">
              Searching catalog...
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-ink-primary">No matches for "{query.trim()}"</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Try another keyword or browse our full collection.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {suggestions.categories.length > 0 && (
                <div className="p-3">
                  <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {suggestions.categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => {
                          setOpen(false);
                          onNavigate?.();
                        }}
                        className="rounded-full border border-line bg-surface-subtle px-3 py-1 text-xs font-medium text-ink-primary transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.products.length > 0 && (
                <div className="p-2">
                  <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                    Products
                  </p>
                  {suggestions.products.map((prod) => (
                    <Link
                      key={prod._id}
                      to={`/products/${prod.slug || prod._id}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-muted"
                    >
                      <img
                        src={prod.images?.[0]}
                        alt={prod.name}
                        onError={handleImageError}
                        className="h-11 w-11 shrink-0 rounded-lg border border-line bg-surface-muted object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink-primary">{prod.name}</p>
                        <p className="text-xs text-ink-secondary">{prod.category?.name}</p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-ink-primary tabular-nums">
                        {formatCurrency(prod.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                className="flex w-full items-center justify-between bg-surface-subtle px-4 py-2.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <span>View all results for "{query.trim()}"</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
