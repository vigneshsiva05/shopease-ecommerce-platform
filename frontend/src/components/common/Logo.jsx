import { Link } from 'react-router-dom';

export const Logo = ({ to = '/', dark = false, className = '' }) => (
  <Link
    to={to}
    className={`inline-flex items-center gap-2.5 select-none group ${className}`}
    aria-label="ShopEase Home"
  >
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors ${
        dark ? 'bg-white text-brand' : 'bg-brand text-white group-hover:bg-brand-hover'
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 9h14l-1.3 10.5a1.5 1.5 0 0 1-1.5 1.3H7.8a1.5 1.5 0 0 1-1.5-1.3L5 9Z" />
        <path d="M9 9V6.5a3 3 0 0 1 6 0V9" />
      </svg>
    </span>
    <span
      className={`font-display text-[19px] font-bold tracking-[-0.03em] ${
        dark ? 'text-white' : 'text-ink-primary'
      }`}
    >
      Shop<span className={dark ? 'text-[#DCE7E2]' : 'text-brand'}>Ease</span>
    </span>
  </Link>
);
