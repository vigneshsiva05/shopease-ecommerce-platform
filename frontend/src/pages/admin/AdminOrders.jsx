import { useCallback, useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { ORDER_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDate, handleImageError } from '../../utils/formatters';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: { status: statusFilter, search, limit: 50 },
      });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 200);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, ...data.order } : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, ...data.order }));
      }
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message || 'Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[28px] font-bold text-ink-primary">Orders</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Inspect purchases, verify shipping details, and update fulfillment statuses.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, name, or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select-field"
          aria-label="Filter order status"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-sm text-ink-secondary">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-surface-subtle/45">
                      <td className="px-5 py-3.5 font-semibold text-ink-primary whitespace-nowrap">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-ink-primary">{order.customerInfo?.name}</p>
                        <p className="text-xs text-ink-secondary">{order.customerInfo?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums whitespace-nowrap">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          disabled={updatingId === order._id || order.orderStatus === 'Cancelled'}
                          value={order.orderStatus}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          aria-label={`Update status for ${order.orderNumber}`}
                          className="h-9 rounded-lg border border-line bg-surface-card px-2.5 text-xs font-medium text-ink-primary disabled:opacity-60"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          aria-label={`View order ${order.orderNumber}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-primary hover:bg-surface-muted"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : ''}
        description={
          selectedOrder ? `Placed on ${formatDate(selectedOrder.createdAt, true)}` : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle p-4">
              <div className="text-sm">
                <p className="font-semibold text-ink-primary">
                  {selectedOrder.customerInfo?.name}
                </p>
                <p className="text-xs text-ink-secondary">
                  {selectedOrder.customerInfo?.email} · {selectedOrder.customerInfo?.phone}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={selectedOrder.orderStatus} />
                <StatusBadge status={selectedOrder.paymentStatus} />
              </div>
            </div>

            <div className="divide-y divide-line rounded-xl border border-line px-4">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 py-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={handleImageError}
                    className="h-12 w-12 rounded-lg border border-line bg-surface-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-ink-secondary">
                      Qty {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-xl border border-line p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Shipping Address
                </h4>
                <p className="mt-2">{selectedOrder.shippingAddress?.street}</p>
                <p>
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                  {selectedOrder.shippingAddress?.postalCode}
                </p>
                <p>{selectedOrder.shippingAddress?.country}</p>
              </div>
              <div className="rounded-xl border border-line p-4 space-y-1.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Payment Summary
                </h4>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Discount</span>
                  <span>-{formatCurrency(selectedOrder.discount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Shipping</span>
                  <span>{formatCurrency(selectedOrder.shippingFee)}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-1.5 font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
