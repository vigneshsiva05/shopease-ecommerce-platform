import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Breadcrumb = ({ items = [], className = '' }) => (
  <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-[13px] ${className}`}>
    {items.map((item, idx) => {
      const isLast = idx === items.length - 1;
      return (
        <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-ink-tertiary" aria-hidden="true" />}
          {isLast || !item.to ? (
            <span className={isLast ? 'font-medium text-ink-primary' : 'text-ink-secondary'}>
              {item.label}
            </span>
          ) : (
            <Link
              to={item.to}
              className="text-ink-secondary transition-colors hover:text-brand"
            >
              {item.label}
            </Link>
          )}
        </span>
      );
    })}
  </nav>
);
