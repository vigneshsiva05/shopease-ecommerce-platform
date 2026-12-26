import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Tags,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const ADMIN_LINKS = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Customers', to: '/admin/users', icon: Users },
];

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { resetLocalCartState } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    resetLocalCartState();
    toast.success('Signed out successfully');
    navigate('/');
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <Logo to="/admin" />
          <p className="mt-1 pl-[46px] text-[11px] font-semibold uppercase tracking-wider text-brand">
            Admin Console
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-4" aria-label="Admin navigation">
        {ADMIN_LINKS.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-ink-primary/80 hover:bg-surface-muted hover:text-ink-primary'
              }`
            }
          >
            <Icon className="h-4 w-4" strokeWidth={1.9} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-line p-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Storefront
        </Link>

        <div className="rounded-xl bg-surface-subtle p-3">
          <p className="truncate text-sm font-semibold text-ink-primary">{user?.name}</p>
          <p className="truncate text-xs text-ink-secondary">{user?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-status-error hover:underline"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface-card lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-ink-primary/40 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 h-full w-64 bg-surface-card shadow-modal">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface-bg/95 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-surface-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-base font-bold text-ink-primary">
            ShopEase Admin
          </span>
          <Link to="/" className="text-xs font-semibold text-brand">
            Store
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
