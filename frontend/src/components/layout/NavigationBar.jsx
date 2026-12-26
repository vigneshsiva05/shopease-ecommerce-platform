import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Logo } from '../common/Logo';
import { SearchBar } from './SearchBar';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'New Arrivals', to: '/shop?newArrival=true&sort=newest' },
];

export const NavigationBar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { itemCount, resetLocalCartState } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleLogout = async () => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    await logout();
    resetLocalCartState();
    toast.success('Signed out successfully');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Top Announcement Bar */}
      <div className="bg-brand text-white">
        <div className="page-container flex h-9 items-center justify-center gap-2 text-center text-[12px] font-medium tracking-[0.01em]">
          <span>Complimentary shipping on orders over $75</span>
          <span className="hidden text-white/40 sm:inline">•</span>
          <span className="hidden sm:inline">
            Use code <strong className="font-semibold text-[#F6E3D7]">WELCOME10</strong> for 10% off
          </span>
        </div>
      </div>

      {/* Main Sticky Nav */}
      <div className="border-b border-line bg-surface-bg/95 backdrop-blur-md">
        <div className="page-container flex h-[68px] items-center justify-between gap-4">
          {/* Left: Mobile hamburger + Logo */}
          <div className="flex items-center gap-2.5 lg:gap-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo />

            {/* Desktop Nav Links */}
            <nav aria-label="Main navigation" className="hidden lg:flex lg:items-center lg:gap-6">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `text-[14px] font-medium transition-colors whitespace-nowrap ${
                      isActive && !item.to.includes('?')
                        ? 'text-brand font-semibold'
                        : 'text-ink-primary/85 hover:text-brand'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Center-Right: Desktop Search */}
          <div className="hidden max-w-sm flex-1 xl:max-w-md lg:block">
            <SearchBar />
          </div>

          {/* Right: Action Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted lg:hidden"
            >
              {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {/* Account Dropdown */}
            <div ref={accountRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={accountOpen}
                  className="flex h-10 items-center gap-2 rounded-lg px-2 text-ink-primary transition-colors hover:bg-surface-muted"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                  <span className="hidden max-w-[96px] truncate text-sm font-medium xl:inline">
                    {user.name?.split(' ')[0]}
                  </span>
                </button>
              ) : (
                <Link
                  to="/login"
                  aria-label="Sign in"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted"
                >
                  <User className="h-5 w-5" strokeWidth={1.85} />
                </Link>
              )}

              <AnimatePresence>
                {user && accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-2xl border border-line bg-surface-card p-1.5 shadow-dropdown"
                  >
                    <div className="border-b border-line px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-ink-primary">{user.name}</p>
                      <p className="truncate text-xs text-ink-secondary">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/orders"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-primary transition-colors hover:bg-surface-muted"
                      >
                        <Package className="h-4 w-4 text-ink-secondary" />
                        My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink-primary transition-colors hover:bg-surface-muted"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="h-4 w-4 text-ink-secondary" />
                          Wishlist
                        </span>
                        {wishlistCount > 0 && (
                          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-ink-secondary">
                            {wishlistCount}
                          </span>
                        )}
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-brand-soft"
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          Admin Panel
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-line pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-status-error transition-colors hover:bg-status-error-soft"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative hidden h-10 w-10 items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted sm:flex"
            >
              <Heart className="h-5 w-5" strokeWidth={1.85} />
              {wishlistCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label={`Shopping cart (${itemCount} items)`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.85} />
              {itemCount > 0 && (
                <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white tabular-nums">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Expandable Mobile Search */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-visible border-t border-line bg-surface-bg px-4 py-3 lg:hidden"
            >
              <SearchBar autoFocus onNavigate={() => setMobileSearchOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-ink-primary/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex h-full w-[290px] max-w-[85vw] flex-col bg-surface-card shadow-modal"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Logo onClick={() => setMobileMenuOpen(false)} />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink-primary transition-colors hover:bg-surface-muted"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-3 border-t border-line" />
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink-primary hover:bg-surface-muted"
                >
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-xs font-semibold text-terracotta">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center rounded-xl px-3.5 py-3 text-[15px] font-medium text-ink-primary hover:bg-surface-muted"
                >
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-brand-soft px-3.5 py-3 text-[15px] font-semibold text-brand"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}
              </nav>
              <div className="border-t border-line p-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="px-1">
                      <p className="text-sm font-semibold text-ink-primary">{user.name}</p>
                      <p className="truncate text-xs text-ink-secondary">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold text-status-error hover:bg-status-error-soft"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex h-10 items-center justify-center rounded-lg border border-line-strong text-sm font-semibold text-ink-primary"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex h-10 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
