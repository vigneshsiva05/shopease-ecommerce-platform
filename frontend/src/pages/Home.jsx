import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { CategoryCard } from '../components/products/CategoryCard';
import { ProductCard } from '../components/products/ProductCard';
import { ProductGrid } from '../components/products/ProductGrid';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import { ErrorState } from '../components/common/ErrorState';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { handleImageError } from '../utils/formatters';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Quality Products',
    description: 'Every item is thoughtfully reviewed for durability, materials, and daily function.',
  },
  {
    icon: Lock,
    title: 'Secure Shopping',
    description: 'Protected checkout flow with encrypted sessions and transparent order totals.',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: 'Simple 30-day return window with prompt support on eligible unused items.',
  },
  {
    icon: Truck,
    title: 'Reliable Delivery',
    description: 'Tracked doorstep dispatch across orders, free on carts over $75.',
  },
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const carouselRef = useRef(null);

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, featRes, newRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products', { params: { featured: 'true', limit: 8 } }),
        api.get('/products', { params: { newArrival: 'true', sort: 'newest', limit: 8 } }),
      ]);
      setCategories((catRes.data.categories || []).slice(0, 6));
      setFeatured(featRes.data.products || []);
      setNewArrivals(newRes.data.products || []);
    } catch (err) {
      setError(err.message || 'Unable to load storefront catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const distance = Math.round(carouselRef.current.clientWidth * 0.75);
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error('Please enter your email address.');
      return;
    }
    setSubscribing(true);
    try {
      const { data } = await api.post('/newsletter', { email: trimmed });
      toast.success(data.message);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      toast.error(err.message || 'Could not subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* Section 1: Editorial Split Hero */}
      <section className="border-b border-line bg-surface-bg">
        <div className="page-container py-10 sm:py-14 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-card px-3.5 py-1.5 text-[12px] font-medium text-ink-secondary">
                <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                Curated Everyday Essentials
              </span>

              <h1 className="mt-6 font-display text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-ink-primary sm:text-[50px] lg:text-[60px]">
                Find Your Next Favourite.
              </h1>

              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-ink-secondary sm:text-[17px]">
                Thoughtfully selected products for everyday living. Discover quality, style and
                value in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/shop">
                  <PrimaryButton size="lg">
                    Explore Collection
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </Link>
                <Link to="/shop?newArrival=true&sort=newest">
                  <SecondaryButton size="lg">Shop New Arrivals</SecondaryButton>
                </Link>
              </div>

              <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
                <div>
                  <p className="font-display text-2xl font-bold text-ink-primary tabular-nums">
                    24+
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-secondary">Curated items</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-ink-primary tabular-nums">
                    6
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-secondary">Core categories</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-ink-primary tabular-nums">
                    $75+
                  </p>
                  <p className="mt-0.5 text-[12px] text-ink-secondary">Free delivery</p>
                </div>
              </div>
            </motion.div>

            {/* Right Asymmetrical Imagery */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
                <div className="col-span-8 overflow-hidden rounded-2xl border border-line bg-surface-muted shadow-card">
                  <img
                    src="/images/cat-home.jpg"
                    alt="Curated home and workspace essentials"
                    onError={handleImageError}
                    className="aspect-[4/5] h-full w-full object-cover"
                  />
                </div>
                <div className="col-span-4 flex flex-col gap-3.5 sm:gap-4">
                  <div className="flex-1 overflow-hidden rounded-2xl border border-line bg-surface-muted shadow-card">
                    <img
                      src="/images/prod-speaker.jpg"
                      alt="Minimalist wireless Bluetooth speaker"
                      onError={handleImageError}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 overflow-hidden rounded-2xl border border-line bg-surface-muted shadow-card">
                    <img
                      src="/images/cat-lifestyle.jpg"
                      alt="Everyday carry and lifestyle goods"
                      onError={handleImageError}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Shop by Category */}
      <section className="page-container py-14 sm:py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-brand">
              Collections
            </p>
            <h2 className="mt-1 font-display text-[24px] font-bold text-ink-primary sm:text-[28px]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
          >
            View all categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={loadHomeData} />
        ) : loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-square rounded-[14px] skeleton-shimmer" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Featured Products */}
      <section className="border-y border-line bg-surface-subtle/60 py-14 sm:py-20">
        <div className="page-container">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-terracotta">
                Editor's Selection
              </p>
              <h2 className="mt-1 font-display text-[24px] font-bold text-ink-primary sm:text-[28px]">
                Featured Products
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors hover:text-brand-hover"
            >
              Browse entire catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={loadHomeData} />
          ) : loading ? (
            <ProductGridSkeleton count={8} columns={4} />
          ) : (
            <ProductGrid products={featured} columns={4} />
          )}
        </div>
      </section>

      {/* Section 4: New Arrivals Horizontal Collection */}
      <section className="page-container py-14 sm:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-brand">
              Just Landed
            </p>
            <h2 className="mt-1 font-display text-[24px] font-bold text-ink-primary sm:text-[28px]">
              New Arrivals
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll new arrivals left"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-primary transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll new arrivals right"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-primary transition-colors hover:border-line-strong hover:bg-surface-muted"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} columns={4} />
        ) : (
          <div
            ref={carouselRef}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-5 sm:px-6 lg:mx-0 lg:px-0"
          >
            {newArrivals.map((product) => (
              <div
                key={product._id}
                className="w-[78%] shrink-0 snap-start sm:w-[45%] md:w-[32%] lg:w-[calc(25%-15px)]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Promotional Banner */}
      <section className="page-container py-4">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface-muted">
          <img
            src="/images/promo-banner.jpg"
            alt="Minimalist oak desk setup with aluminum laptop stand and brass lamp"
            onError={handleImageError}
            className="h-[340px] w-full object-cover object-center sm:h-[400px] lg:h-[420px]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#191B19]/75 via-[#191B19]/45 to-transparent" />
          <div className="absolute inset-0 flex items-center p-7 sm:p-12 lg:p-16">
            <div className="max-w-lg text-white">
              <p className="text-[12px] font-semibold uppercase tracking-widest text-[#F0D4C7]">
                Seasonal Edit
              </p>
              <h2 className="mt-3 font-display text-[30px] font-bold leading-tight sm:text-[38px]">
                Good design. Great everyday value.
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-white/85 sm:text-[15px]">
                Save up to 25% on thoughtfully constructed workspace, home, and carry essentials
                designed to last past the season.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/shop?discount=true">
                  <PrimaryButton size="lg" className="bg-white text-ink-primary hover:bg-surface-muted">
                    Explore Products
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Why ShopEase */}
      <section className="page-container py-16 sm:py-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-[24px] font-bold text-ink-primary sm:text-[28px]">
            Why ShopEase?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">
            Built around straightforward browsing, honest pricing, and dependable delivery.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-[14px] border border-line bg-surface-card p-6 shadow-card"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" strokeWidth={1.85} />
              </div>
              <h3 className="font-display text-[17px] font-semibold text-ink-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 7: Newsletter */}
      <section className="page-container pb-6">
        <div className="rounded-2xl border border-line bg-surface-card px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-brand">
            The ShopEase Dispatch
          </p>
          <h2 className="mt-2 font-display text-[26px] font-bold text-ink-primary sm:text-[32px]">
            Get early access to new drops
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-ink-secondary">
            Sign up for seasonal releases, restock notes, and 10% off your first order with code{' '}
            <span className="font-semibold text-ink-primary">WELCOME10</span>.
          </p>

          {subscribed ? (
            <div className="mx-auto mt-7 inline-flex items-center gap-2 rounded-xl border border-[#B9DFCE] bg-status-success-soft px-5 py-3 text-sm font-medium text-status-success">
              You're subscribed — check your inbox for WELCOME10.
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="input-field h-12 flex-1"
              />
              <PrimaryButton type="submit" size="lg" loading={subscribing} className="shrink-0">
                Subscribe
              </PrimaryButton>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
