import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../services/api';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ErrorState } from '../components/common/ErrorState';
import { handleImageError } from '../utils/formatters';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch (err) {
      setError(err.message || 'Could not load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="page-container py-8 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} />

      <div className="mt-5 mb-10">
        <h1 className="font-display text-[32px] font-bold text-ink-primary sm:text-[40px]">
          Browse Categories
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          Explore our curated departments across technology, wardrobe staples, homeware, carry,
          and active living.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  onError={handleImageError}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-start justify-between gap-4 p-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink-primary group-hover:text-brand">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {cat.description}
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-brand">
                    {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                  </p>
                </div>
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-primary transition-colors group-hover:bg-brand group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
