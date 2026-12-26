import { Link } from 'react-router-dom';
import { Heart, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { PriceDisplay } from '../common/PriceDisplay';
import { RatingStars } from '../common/RatingStars';
import { getDiscountPercent, handleImageError } from '../../utils/formatters';

export const ProductCard = ({ product, className = '' }) => {
  const { addToCart, mutatingId } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const saved = isInWishlist(product._id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = Number(product.stock) <= 0;
  const adding = mutatingId === product._id;

  const productLink = `/products/${product.slug || product._id}`;

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[14px] border border-line bg-surface-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover ${className}`}
    >
      {/* Image container */}
      <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
        <Link to={productLink} className="block h-full w-full" aria-label={product.name}>
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="inline-flex w-fit rounded-md bg-terracotta px-2 py-0.5 text-[11px] font-semibold text-white">
              -{discount}%
            </span>
          )}
          {!discount && product.isNewArrival && (
            <span className="inline-flex w-fit rounded-md bg-ink-primary/85 px-2 py-0.5 text-[11px] font-medium text-white">
              New
            </span>
          )}
          {outOfStock && (
            <span className="inline-flex w-fit rounded-md bg-surface-card/95 px-2 py-0.5 text-[11px] font-semibold text-status-error">
              Out of stock
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-150 ${
            saved
              ? 'border-terracotta/30 bg-white text-terracotta shadow-sm'
              : 'border-white/60 bg-white/90 text-ink-primary hover:bg-white hover:text-terracotta'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-terracotta' : ''}`} strokeWidth={1.9} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="truncate text-[12px] font-medium text-ink-secondary">
            {product.category?.name || 'Essentials'}
          </span>
        </div>

        <Link
          to={productLink}
          className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink-primary transition-colors hover:text-brand sm:text-[16px]"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="sm" />
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2">
            <PriceDisplay price={product.price} originalPrice={product.originalPrice} size="md" />
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={() => addToCart(product, 1)}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface-bg text-[13px] font-semibold text-ink-primary transition-colors hover:border-brand hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-line-strong disabled:hover:bg-surface-bg disabled:hover:text-ink-primary"
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            <span>{outOfStock ? 'Unavailable' : adding ? 'Adding...' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
