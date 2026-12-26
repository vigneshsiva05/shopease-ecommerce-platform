import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { PriceDisplay } from '../components/common/PriceDisplay';
import { PrimaryButton } from '../components/common/Buttons';
import { handleImageError } from '../utils/formatters';

export default function Wishlist() {
  const { user } = useAuth();
  const { products, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

      <div className="mt-5 mb-8">
        <h1 className="font-display text-[32px] font-bold text-ink-primary sm:text-[38px]">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Keep track of pieces you love and move them to your bag whenever you're ready.
        </p>
      </div>

      {!user ? (
        <EmptyState
          icon={Heart}
          title="Sign in to view your wishlist"
          description="Your saved products stay synced to your ShopEase account across every device."
          actionLabel="Sign In"
          actionTo="/login"
        />
      ) : loading ? (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-80 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product while browsing to save it for later."
          actionLabel="Explore Products"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <article
              key={product._id}
              className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-surface-card shadow-card"
            >
              <Link
                to={`/products/${product.slug || product._id}`}
                className="aspect-square overflow-hidden bg-surface-muted"
              >
                <img
                  src={product.images?.[0]}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[12px] text-ink-secondary">
                  {product.category?.name || 'Essentials'}
                </p>
                <Link
                  to={`/products/${product.slug || product._id}`}
                  className="mt-0.5 line-clamp-2 font-display text-[15px] font-semibold text-ink-primary hover:text-brand"
                >
                  {product.name}
                </Link>
                <div className="mt-2">
                  <PriceDisplay price={product.price} originalPrice={product.originalPrice} />
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <PrimaryButton
                    size="sm"
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product, 1)}
                    className="flex-1"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {product.stock <= 0 ? 'Out of stock' : 'Add to Cart'}
                  </PrimaryButton>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-secondary transition-colors hover:border-[#EAC0C0] hover:bg-status-error-soft hover:text-status-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
