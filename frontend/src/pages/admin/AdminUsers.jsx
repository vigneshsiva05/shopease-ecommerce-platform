import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import { SecondaryButton } from '../../components/common/Buttons';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [inspectData, setInspectData] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { search } });
      setUsers(data.users || []);
    } catch (err) {
      toast.error(err.message || 'Could not load customers.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const viewCustomerHistory = async (userId) => {
    try {
      const { data } = await api.get(`/admin/users/${userId}/orders`);
      setInspectData(data);
    } catch (err) {
      toast.error(err.message || 'Could not load customer orders.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[28px] font-bold text-ink-primary">Customers</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Registered shoppers and their lifetime order history.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer name or email..."
          className="input-field pl-10"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Orders</th>
                  <th className="px-4 py-3.5">Total Spent</th>
                  <th className="px-5 py-3.5 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-sm text-ink-secondary">
                      No registered customers yet.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u._id} className="hover:bg-surface-subtle/45">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                            {u.name?.charAt(0).toUpperCase() || 'U'}
                          </span>
                          <div>
                            <p className="font-semibold text-ink-primary">{u.name}</p>
                            <p className="text-xs text-ink-secondary">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 font-medium tabular-nums">{u.orderCount}</td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums">
                        {formatCurrency(u.totalSpent)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <SecondaryButton size="sm" onClick={() => viewCustomerHistory(u._id)}>
                          View Orders
                        </SecondaryButton>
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
        open={Boolean(inspectData)}
        onClose={() => setInspectData(null)}
        title={inspectData?.user?.name || 'Customer Orders'}
        description={inspectData?.user?.email}
        maxWidth="max-w-xl"
      >
        {inspectData && (
          <div className="space-y-3">
            {inspectData.orders.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-secondary">
                This customer has not placed any orders yet.
              </p>
            ) : (
              inspectData.orders.map((ord) => (
                <div
                  key={ord._id}
                  className="flex items-center justify-between rounded-xl border border-line p-4"
                >
                  <div>
                    <p className="font-semibold text-ink-primary">{ord.orderNumber}</p>
                    <p className="text-xs text-ink-secondary">
                      {formatDate(ord.createdAt)} · {ord.items.length} item(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">{formatCurrency(ord.totalAmount)}</p>
                    <div className="mt-1">
                      <StatusBadge status={ord.orderStatus} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
