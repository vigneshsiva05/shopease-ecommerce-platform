import { NavLink } from 'react-router-dom';
import { Grid2X2, Heart, Home, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export const MobileBottomNav = () => {
  const { itemCount } = useCart();
  const { user } = useAuth();

  const items = [
    { label: 'Home', to: '/', icon: Home, end: true },
    { label: 'Shop', to: '/shop', icon: Grid2X2 },
    { label: 'Wishlist', to: '/wishlist', icon: Heart },
    { label: 'Cart', to: '/cart', icon: ShoppingBag, badge: itemCount },
    { label: user ? 'Orders' : 'Account', to: user ? '/orders' : '/login', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-surface-card/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {items.map(({ label, to, icon: Icon, end, badge }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-brand' : 'text-ink-secondary'
              }`
            }
          >
            <span className="relative">
              <Icon className="h-5 w-5" strokeWidth={1.85} />
              {badge > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-white tabular-nums">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
