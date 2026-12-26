import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ShoppingBag, Truck } from 'lucide-react';
import api from '../services/api';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorState } from '../components/common/ErrorState';
import { formatCurrency, formatDate, handleImageError } from '../utils/formatters';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
      } catch (err) {
        setError(err.message || 'Could not load order confirmation.');
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="page-container max-w-3xl py-16">
        <div className="h-96 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page-container max-w-2xl py-16">
        <ErrorState title="Order not found" message={error} />
        <div className="mt-6 text-center">
          <Link to="/orders">
            <PrimaryButton>View My Orders</PrimaryButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-3xl py-12 sm:py-16">
      <div className="rounded-2xl border border-line bg-surface-card p-6 sm:p-10 shadow-card">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-status-success-soft text-status-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-5 font-display text-[28px] font-bold text-ink-primary sm:text-[34px]">
            Your order has been placed!
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Thank you for shopping with ShopEase. A confirmation record has been saved to your
            account.
          </p>
        </div>

        <div className="mt-8 grid gap-4 rounded-xl border border-line bg-surface-subtle p-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Order ID
            </p>
            <p className="mt-1 font-display text-sm font-bold text-ink-primary">
              {order.orderNumber}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Order Date
            </p>
            <p className="mt-1 text-sm font-medium text-ink-primary">
              {formatDate(order.createdAt, true)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Status
            </p>
            <div className="mt-1">
              <StatusBadge status={order.orderStatus} />
            </div>
          </div>
        </div>

        {/* Items purchased */}
        <div className="mt-8">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink-primary">
            <Package className="h-4 w-4 text-brand" />
            Items Purchased
          </h2>
          <div className="mt-4 divide-y divide-line rounded-xl border border-line px-4">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center gap-4 py-3.5">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={handleImageError}
                  className="h-14 w-14 rounded-lg border border-line bg-surface-muted object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-primary">{item.name}</p>
                  <p className="text-xs text-ink-secondary tabular-nums">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink-primary tabular-nums">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Address, Payment, Delivery */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Shipping Address
            </h3>
            <p className="mt-2 text-sm font-semibold text-ink-primary">
              {order.customerInfo?.name}
            </p>
            <p className="text-sm text-ink-secondary">{order.shippingAddress?.street}</p>
            <p className="text-sm text-ink-secondary">
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
              {order.shippingAddress?.postalCode}
            </p>
            <p className="text-sm text-ink-secondary">{order.shippingAddress?.country}</p>
          </div>

          <div className="rounded-xl border border-line p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Payment &amp; Delivery
            </h3>
            <p className="mt-2 text-sm font-semibold text-ink-primary">
              {order.paymentMethod === 'DEMO_CARD'
                ? 'Demo Instant Payment (Simulated)'
                : 'Cash on Delivery'}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary">
              <Truck className="h-4 w-4 text-brand" />
              Estimated delivery: {formatDate(order.estimatedDelivery)}
            </p>
          </div>
        </div>

        {/* Totals */}
        <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Subtotal</dt>
            <dd className="tabular-nums">{formatCurrency(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-status-success">
              <dt>Discount {order.promoCode ? `(${order.promoCode})` : ''}</dt>
              <dd className="tabular-nums">-{formatCurrency(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-secondary">Shipping</dt>
            <dd className="tabular-nums">
              {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink-primary">
            <dt>Total Paid / Due</dt>
            <dd className="font-display text-xl tabular-nums">
              {formatCurrency(order.totalAmount)}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/orders">
            <PrimaryButton size="lg" className="w-full sm:w-auto">
              View My Orders
            </PrimaryButton>
          </Link>
          <Link to="/shop">
            <SecondaryButton size="lg" className="w-full sm:w-auto">
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </SecondaryButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
