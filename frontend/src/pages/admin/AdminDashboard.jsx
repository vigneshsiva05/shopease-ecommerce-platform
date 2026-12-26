import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ErrorState } from '../../components/common/ErrorState';
import { formatCurrency, formatDate, handleImageError } from '../../utils/formatters';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Could not load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-56 rounded skeleton-shimmer" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 rounded-2xl skeleton-shimmer" />
          <div className="h-72 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const { stats, revenueSeries, categoryBreakdown, recentOrders, lowStockProducts } = data;

  const kpis = [
    {
      label: 'Recorded Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: `Avg order ${formatCurrency(stats.avgOrderValue)}`,
      icon: DollarSign,
      tint: 'bg-brand-soft text-brand',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      sub: `${stats.statusCounts?.Pending || 0} pending review`,
      icon: ShoppingCart,
      tint: 'bg-terracotta-soft text-terracotta',
    },
    {
      label: 'Total Products',
      value: stats.totalProducts.toLocaleString(),
      sub: `${stats.activeProducts} active in catalog`,
      icon: Package,
      tint: 'bg-surface-muted text-ink-primary',
    },
    {
      label: 'Customers',
      value: stats.totalCustomers.toLocaleString(),
      sub: 'Registered shoppers',
      icon: Users,
      tint: 'bg-status-success-soft text-status-success',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-bold text-ink-primary sm:text-[32px]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Live metrics calculated directly from MongoDB orders, catalog, and customer records.
          </p>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
        >
          Manage Catalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, sub, icon: Icon, tint }) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-surface-card p-5 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-ink-secondary">{label}</p>
                <p className="mt-2 font-display text-2xl font-bold text-ink-primary tabular-nums">
                  {value}
                </p>
                <p className="mt-1 text-xs text-ink-secondary">{sub}</p>
              </div>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" strokeWidth={1.85} />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface-card p-6 shadow-card">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-ink-primary">Revenue Over Time</h2>
            <p className="text-xs text-ink-secondary">Non-cancelled order totals by month</p>
          </div>
          {revenueSeries.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
              No sales data recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="seRevenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#285B4A" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#285B4A" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E7E1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#737873' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#737873' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E7E7E1',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#285B4A"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#seRevenueFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-surface-card p-6 shadow-card">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-ink-primary">
              Revenue by Category
            </h2>
            <p className="text-xs text-ink-secondary">Performance across active store departments</p>
          </div>
          {categoryBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-ink-secondary">
              Category breakdown will appear after orders are placed.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E7E1" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#737873' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#737873' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E7E7E1',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="revenue" fill="#C47759" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card lg:col-span-8">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="font-display text-lg font-bold text-ink-primary">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-subtle text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-ink-secondary">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-surface-subtle/50">
                      <td className="px-6 py-3.5 font-semibold text-ink-primary">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-ink-primary">{order.customerInfo?.name}</p>
                        <p className="text-xs text-ink-secondary">{order.customerInfo?.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface-card shadow-card lg:col-span-4">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-primary">
              <AlertTriangle className="h-4 w-4 text-status-warning" />
              Low Stock
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-brand hover:underline">
              Restock
            </Link>
          </div>
          <div className="divide-y divide-line">
            {lowStockProducts.length === 0 ? (
              <p className="p-6 text-center text-sm text-ink-secondary">
                All active products have healthy inventory levels.
              </p>
            ) : (
              lowStockProducts.map((prod) => (
                <div key={prod._id} className="flex items-center gap-3 px-6 py-3.5">
                  <img
                    src={prod.images?.[0]}
                    alt={prod.name}
                    onError={handleImageError}
                    className="h-10 w-10 rounded-lg border border-line bg-surface-muted object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-primary">{prod.name}</p>
                    <p className="text-xs text-ink-secondary">{prod.category?.name}</p>
                  </div>
                  <StatusBadge
                    status={prod.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                    label={`${prod.stock} left`}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
