import { useCallback, useEffect, useState } from 'react';
import { Package, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { SecondaryButton } from '../components/common/Buttons';
import { CANCELLABLE_STATUSES } from '../utils/constants';
import { formatCurrency, formatDate, handleImageError } from '../utils/formatters';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/orders/${cancelTarget._id}/cancel`);
      setOrders((prev) =>
        prev.map((o) => (o._id === cancelTarget._id ? data.order : o))
      );
      if (selectedOrder?._id === cancelTarget._id) {
        setSelectedOrder(data.order);
      }
      toast.success(data.message);
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="page-container py-8 sm:py-10">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'My Orders' }]} />

      <div className="mt-5 mb-8">
        <h1 className="font-display text-[32px] font-bold text-ink-primary sm:text-[38px]">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Track delivery status, inspect past purchases, or cancel eligible orders.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="When you place an order on ShopEase, it will appear here with live status tracking."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canCancel = CANCELLABLE_STATUSES.includes(order.orderStatus);
            return (
              <article
                key={order._id}
                className="rounded-2xl border border-line bg-surface-card p-5 sm:p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        Order ID
                      </p>
                      <p className="font-display font-bold text-ink-primary">
                        {order.orderNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        Date Placed
                      </p>
                      <p className="text-ink-primary">{formatDate(order.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        Total
                      </p>
                      <p className="font-semibold text-ink-primary tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                        Payment
                      </p>
                      <p className="text-ink-primary">
                        {order.paymentMethod === 'DEMO_CARD' ? 'Demo Payment' : 'Cash on Delivery'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={order.orderStatus} />
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    <div className="flex -space-x-2">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <img
                          key={`${item.productId}-${idx}`}
                          src={item.image}
                          alt={item.name}
                          onError={handleImageError}
                          className="h-12 w-12 rounded-lg border-2 border-white bg-surface-muted object-cover"
                        />
                      ))}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-primary">
                        {order.items[0]?.name}
                        {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {order.orderStatus === 'Delivered'
                          ? 'Delivered'
                          : order.orderStatus === 'Cancelled'
                          ? 'Order cancelled'
                          : `Est. delivery: ${formatDate(order.estimatedDelivery)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <SecondaryButton size="sm" onClick={() => setSelectedOrder(order)}>
                      View Details
                    </SecondaryButton>
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="h-9 rounded-lg border border-[#EAC0C0] px-3.5 text-xs font-semibold text-status-error transition-colors hover:bg-status-error-soft"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        description={selectedOrder ? `Placed on ${formatDate(selectedOrder.createdAt, true)}` : ''}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-subtle p-4">
              <div className="flex items-center gap-2 text-sm text-ink-primary">
                <Truck className="h-4 w-4 text-brand" />
                <span>
                  {selectedOrder.orderStatus === 'Cancelled'
                    ? 'Cancelled'
                    : `Est. delivery ${formatDate(selectedOrder.estimatedDelivery)}`}
                </span>
              </div>
              <StatusBadge status={selectedOrder.orderStatus} />
            </div>

            <div className="divide-y divide-line rounded-xl border border-line px-4">
              {selectedOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex items-center gap-3 py-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={handleImageError}
                    className="h-12 w-12 rounded-lg border border-line bg-surface-muted object-cover"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line p-4 text-sm">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Delivery Address
                </h4>
                <p className="mt-2 font-semibold text-ink-primary">
                  {selectedOrder.customerInfo?.name}
                </p>
                <p className="text-ink-secondary">{selectedOrder.shippingAddress?.street}</p>
                <p className="text-ink-secondary">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                  {selectedOrder.shippingAddress?.postalCode}
                </p>
                <p className="text-ink-secondary">{selectedOrder.shippingAddress?.country}</p>
              </div>

              <dl className="rounded-xl border border-line p-4 text-sm space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Summary
                </h4>
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">Subtotal</dt>
                  <dd className="tabular-nums">{formatCurrency(selectedOrder.subtotal)}</dd>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-status-success">
                    <dt>Discount</dt>
                    <dd className="tabular-nums">-{formatCurrency(selectedOrder.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-ink-secondary">Shipping</dt>
                  <dd className="tabular-nums">
                    {selectedOrder.shippingFee === 0
                      ? 'Free'
                      : formatCurrency(selectedOrder.shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 font-bold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatCurrency(selectedOrder.totalAmount)}</dd>
                </div>
              </dl>
            </div>

            {selectedOrder.statusHistory?.length > 0 && (
              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Status Timeline
                </h4>
                <ol className="space-y-3 border-l-2 border-line pl-4">
                  {[...selectedOrder.statusHistory].reverse().map((entry, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand ring-4 ring-surface-card" />
                      <p className="text-sm font-semibold text-ink-primary">{entry.status}</p>
                      <p className="text-xs text-ink-secondary">{entry.note}</p>
                      <p className="text-[11px] text-ink-tertiary">
                        {formatDate(entry.timestamp, true)}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel this order?"
        message={
          cancelTarget
            ? `Order ${cancelTarget.orderNumber} will be cancelled and reserved stock will be restored.`
            : ''
        }
        confirmLabel="Cancel Order"
      />
    </div>
  );
}
