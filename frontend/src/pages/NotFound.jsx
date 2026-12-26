import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../components/common/Buttons';

export default function NotFound() {
  return (
    <div className="page-container flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-muted text-brand">
        <Compass className="h-7 w-7" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">404</p>
      <h1 className="mt-2 font-display text-[32px] font-bold text-ink-primary sm:text-[40px]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">
        The page you're looking for doesn't exist or may have moved. Head back home or explore the
        ShopEase catalog.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <PrimaryButton>Back to Home</PrimaryButton>
        </Link>
        <Link to="/shop">
          <SecondaryButton>Explore Shop</SecondaryButton>
        </Link>
      </div>
    </div>
  );
}
