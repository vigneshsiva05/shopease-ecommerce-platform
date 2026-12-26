import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { PriceDisplay } from '../components/common/PriceDisplay';
import { RatingStars } from '../components/common/RatingStars';
import { QuantitySelector } from '../components/common/QuantitySelector';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { ProductGrid } from '../components/products/ProductGrid';
import { ProductDetailSkeleton } from '../components/common/LoadingSkeleton';
import { ErrorState } from '../components/common/ErrorState';
import { formatDate, handleImageError } from '../utils/formatters';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, mutatingId } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviewsData, setReviewsData] = useState({
    reviews: [],
    summary: { total: 0, average: 0, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } },
  });
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setRelated(data.relatedProducts || []);
      setSelectedImage(0);
      setQuantity(1);

      const revRes = await api.get(`/reviews/${data.product._id}`);
      setReviewsData({
        reviews: revRes.data.reviews || [],
        summary: revRes.data.summary || {
          total: 0,
          average: 0,
          distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        },
      });
    } catch (err) {
      setError(err.message || 'Product could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [loadProduct]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast('Please sign in to leave a review');
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/reviews/${product._id}`, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      toast.success(data.message);
      setReviewTitle('');
      setReviewComment('');
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${product._id}`),
        api.get(`/reviews/${product._id}`),
      ]);
      setProduct(prodRes.data.product);
      setReviewsData({
        reviews: revRes.data.reviews || [],
        summary: revRes.data.summary,
      });
    } catch (err) {
      toast.error(err.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container py-10">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-container py-14">
        <ErrorState
          title="Product not found"
          message={error || 'This product may have been removed or is unavailable.'}
          onRetry={loadProduct}
        />
      </div>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const saved = isInWishlist(product._id);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const adding = mutatingId === product._id;

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: '/shop' },
          ...(product.category?.slug
            ? [{ label: product.category.name, to: `/shop?category=${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      {/* Top Product Section */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Gallery */}
        <div className="lg:col-span-6">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line bg-surface-muted cursor-zoom-in"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y, active: true });
            }}
            onMouseLeave={() => setZoomOrigin((prev) => ({ ...prev, active: false }))}
          >
            <img
              src={images[selectedImage]}
              alt={product.name}
              onError={handleImageError}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomOrigin.active ? 'scale(1.6)' : 'scale(1)',
              }}
              className="h-full w-full object-cover transition-transform duration-200 ease-out"
            />
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`overflow-hidden rounded-xl border-2 bg-surface-muted transition-all ${
                    selectedImage === idx
                      ? 'border-brand'
                      : 'border-line hover:border-line-strong'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={handleImageError}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand">
            <span>{product.brand || 'ShopEase Studio'}</span>
            {product.category?.name && (
              <>
                <span className="text-ink-tertiary">/</span>
                <Link
                  to={`/shop?category=${product.category.slug}`}
                  className="text-ink-secondary hover:text-brand"
                >
                  {product.category.name}
                </Link>
              </>
            )}
          </div>

          <h1 className="mt-2 font-display text-[28px] font-bold leading-tight text-ink-primary sm:text-[36px]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className="hover:opacity-80"
            >
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount}
                size="md"
                showValue
              />
            </button>
            <span className="text-ink-tertiary">•</span>
            {outOfStock ? (
              <span className="text-sm font-semibold text-status-error">Out of stock</span>
            ) : lowStock ? (
              <span className="text-sm font-semibold text-[#946414]">
                Only {product.stock} left in stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-status-success">
                <CheckCircle2 className="h-4 w-4" />
                In stock ({product.stock} available)
              </span>
            )}
          </div>

          <div className="mt-5">
            <PriceDisplay
              price={product.price}
              originalPrice={product.originalPrice}
              size="lg"
              showDiscount
            />
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-ink-secondary">
            {product.shortDescription || product.description}
          </p>

          {/* Actions */}
          <div className="mt-8 space-y-4 border-y border-line py-6">
            <div className="flex flex-wrap items-center gap-3">
              <QuantitySelector
                value={quantity}
                min={1}
                max={Math.max(1, product.stock)}
                disabled={outOfStock}
                onChange={setQuantity}
              />

              <PrimaryButton
                size="lg"
                disabled={outOfStock}
                loading={adding}
                onClick={() => addToCart(product, quantity)}
                className="flex-1 min-w-[200px]"
              >
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </PrimaryButton>

              <SecondaryButton
                size="lg"
                onClick={() => toggleWishlist(product)}
                aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`px-4 ${saved ? 'border-terracotta/40 text-terracotta' : ''}`}
              >
                <Heart className={`h-5 w-5 ${saved ? 'fill-terracotta text-terracotta' : ''}`} />
              </SecondaryButton>
            </div>
            <p className="text-xs text-ink-secondary">
              Free standard shipping on orders over $75. Prices are verified at checkout.
            </p>
          </div>

          {/* Delivery & Policy */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-surface-card p-3.5">
              <Truck className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-semibold text-ink-primary">Fast Dispatch</p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">Ships within 1–2 business days</p>
            </div>
            <div className="rounded-xl border border-line bg-surface-card p-3.5">
              <RotateCcw className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-semibold text-ink-primary">30-Day Returns</p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">Hassle-free returns on unused items</p>
            </div>
            <div className="rounded-xl border border-line bg-surface-card p-3.5">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-semibold text-ink-primary">1-Year Warranty</p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">Coverage for manufacturing defects</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Specifications / Reviews */}
      <section className="mt-16">
        <div className="flex gap-6 border-b border-line overflow-x-auto no-scrollbar">
          {[
            { id: 'description', label: 'Description' },
            { id: 'specifications', label: 'Specifications' },
            { id: 'reviews', label: `Reviews (${reviewsData.summary.total})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative whitespace-nowrap pb-3.5 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'text-brand'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-brand" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {activeTab === 'description' && (
            <div className="max-w-3xl space-y-4 text-[15px] leading-relaxed text-ink-secondary">
              <p>{product.description}</p>
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-line bg-surface-card px-3 py-1 text-xs font-medium text-ink-secondary"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'specifications' && (
            <div className="max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface-card">
              {(product.specifications || []).length === 0 ? (
                <p className="p-6 text-sm text-ink-secondary">
                  Detailed specifications are not available for this item yet.
                </p>
              ) : (
                <dl className="divide-y divide-line">
                  {product.specifications.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="grid grid-cols-1 gap-1 px-6 py-4 sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="text-sm font-medium text-ink-secondary">{spec.label}</dt>
                      <dd className="text-sm font-medium text-ink-primary sm:col-span-2">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid gap-10 lg:grid-cols-12">
              {/* Summary + Form */}
              <div className="space-y-6 lg:col-span-5">
                <div className="rounded-2xl border border-line bg-surface-card p-6">
                  <div className="flex items-center gap-4">
                    <span className="font-display text-4xl font-bold text-ink-primary tabular-nums">
                      {Number(reviewsData.summary.average || 0).toFixed(1)}
                    </span>
                    <div>
                      <RatingStars rating={reviewsData.summary.average} size="md" />
                      <p className="mt-1 text-xs text-ink-secondary">
                        Based on {reviewsData.summary.total}{' '}
                        {reviewsData.summary.total === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviewsData.summary.distribution?.[star] || 0;
                      const pct = reviewsData.summary.total
                        ? Math.round((count / reviewsData.summary.total) * 100)
                        : 0;
                      return (
                        <div key={star} className="flex items-center gap-3 text-xs">
                          <span className="w-7 text-ink-secondary">{star}★</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                            <div
                              className="h-full rounded-full bg-status-warning"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-ink-secondary tabular-nums">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Write a review */}
                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-2xl border border-line bg-surface-card p-6 space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-ink-primary">
                    Write a Review
                  </h3>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                      Your Rating
                    </label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-6 w-6 transition-colors ${
                              star <= reviewRating
                                ? 'fill-status-warning text-status-warning'
                                : 'text-line-strong'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                      Review Title (optional)
                    </label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="Summarize your experience"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                      Your Review
                    </label>
                    <textarea
                      rows={4}
                      required
                      minLength={5}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share what you liked or how the product fits into your routine..."
                      className="textarea-field"
                    />
                  </div>

                  <PrimaryButton type="submit" loading={submittingReview} className="w-full">
                    {user ? 'Publish Review' : 'Sign in to Review'}
                  </PrimaryButton>
                </form>
              </div>

              {/* Reviews list */}
              <div className="space-y-4 lg:col-span-7">
                {reviewsData.reviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-line-strong bg-surface-card p-10 text-center">
                    <p className="font-display text-lg font-semibold text-ink-primary">
                      No reviews yet
                    </p>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Be the first shopper to share your thoughts on this product.
                    </p>
                  </div>
                ) : (
                  reviewsData.reviews.map((rev) => (
                    <article
                      key={rev._id}
                      className="rounded-2xl border border-line bg-surface-card p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                            {rev.userId?.name?.charAt(0).toUpperCase() || 'S'}
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-ink-primary">
                              {rev.userId?.name || 'Customer'}
                            </p>
                            <p className="text-xs text-ink-secondary">
                              {formatDate(rev.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {rev.verifiedPurchase && (
                            <span className="rounded-full bg-status-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-status-success">
                              Verified Purchase
                            </span>
                          )}
                          <RatingStars rating={rev.rating} size="sm" />
                        </div>
                      </div>
                      {rev.title && (
                        <h4 className="mt-3 font-display text-[15px] font-semibold text-ink-primary">
                          {rev.title}
                        </h4>
                      )}
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {rev.comment}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-12">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="font-display text-[24px] font-bold text-ink-primary">
                You May Also Like
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Similar picks from {product.category?.name || 'our collection'}
              </p>
            </div>
          </div>
          <ProductGrid products={related} columns={4} />
        </section>
      )}
    </div>
  );
}
