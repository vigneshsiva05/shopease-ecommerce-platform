import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { CartItem } from '../components/cart/CartItem';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { formatCurrency } from '../utils/formatters';

export default function Cart() {
  const { items, pricing, itemCount, loading, mutatingId, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/checkout' } });
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="page-container py-12">
        <div className="h-10 w-48 rounded skeleton-shimmer" />
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="h-72 rounded-2xl skeleton-shimmer lg:col-span-2" />
          <div className="h-64 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart' }]} />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-ink-primary sm:text-[38px]">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-ink-secondary tabular-nums">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-status-error"
          >
            <Trash2 className="h-4 w-4" />
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Explore our curated collection to find your next favourite."
            actionLabel="Shop Now"
            actionTo="/shop"
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-8">
            {/* Free shipping indicator */}
            <div className="mb-4 rounded-2xl border border-line bg-surface-card p-4">
              <div className="flex items-center gap-2.5 text-sm">
                <Truck className="h-4 w-4 shrink-0 text-brand" />
                {pricing.remainingForFreeShipping > 0 ? (
                  <p className="text-ink-primary">
                    Add{' '}
                    <strong className="font-semibold text-brand tabular-nums">
                      {formatCurrency(pricing.remainingForFreeShipping)}
                    </strong>{' '}
                    more to unlock complimentary shipping.
                  </p>
                ) : (
                  <p className="font-medium text-status-success">
                    You've unlocked complimentary standard shipping!
                  </p>
                )}
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-300"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((pricing.subtotal / pricing.freeShippingThreshold) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface-card px-5 sm:px-6 shadow-card">
              {items.map((item) => (
                <CartItem
                  key={item.productId}
                  item={item}
                  busy={mutatingId === item.productId}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>

            <div className="mt-5">
              <Link to="/shop">
                <SecondaryButton size="sm">Continue Shopping</SecondaryButton>
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-[128px] rounded-2xl border border-line bg-surface-card p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-ink-primary">Order Summary</h2>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">Subtotal</dt>
                  <dd className="font-medium text-ink-primary tabular-nums">
                    {formatCurrency(pricing.subtotal)}
                  </dd>
                </div>
                {pricing.catalogSavings > 0 && (
                  <div className="flex justify-between text-status-success">
                    <dt>Catalog savings</dt>
                    <dd className="font-medium tabular-nums">
                      -{formatCurrency(pricing.catalogSavings)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">Estimated shipping</dt>
                  <dd className="font-medium text-ink-primary tabular-nums">
                    {pricing.shippingFee === 0 ? 'Free' : formatCurrency(pricing.shippingFee)}
                  </dd>
                </div>
                <div className="border-t border-line pt-3.5 flex justify-between items-baseline">
                  <dt className="font-display text-base font-bold text-ink-primary">
                    Estimated Total
                  </dt>
                  <dd className="font-display text-xl font-bold text-ink-primary tabular-nums">
                    {formatCurrency(pricing.totalAmount)}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-[12px] text-ink-secondary">
                Have a promo code (e.g. WELCOME10)? You can apply it during checkout. Final totals
                are always verified on our server.
              </p>

              <PrimaryButton size="lg" className="mt-6 w-full" onClick={handleCheckout}>
                {user ? 'Proceed to Checkout' : 'Sign in to Checkout'}
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
            </div>
          </aside>
        </div>
      )}

      <ConfirmationDialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={async () => {
          await clearCart();
          setConfirmClearOpen(false);
        }}
        title="Clear shopping cart?"
        message="All items currently saved in your shopping bag will be removed."
        confirmLabel="Clear Cart"
      />
    </div>
  );
}
