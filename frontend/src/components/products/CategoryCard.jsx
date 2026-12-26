import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { handleImageError } from '../../utils/formatters';

export const CategoryCard = ({ category }) => (
  <Link
    to={`/shop?category=${category.slug}`}
    className="group relative flex flex-col overflow-hidden rounded-[14px] border border-line bg-surface-card transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover"
  >
    <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
      <img
        src={category.image}
        alt={category.name}
        loading="lazy"
        onError={handleImageError}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-primary/60 via-ink-primary/10 to-transparent transition-opacity duration-300" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
        <div>
          <h3 className="font-display text-[17px] font-semibold text-white">{category.name}</h3>
          {typeof category.productCount === 'number' && (
            <p className="text-[12px] text-white/80">
              {category.productCount} {category.productCount === 1 ? 'item' : 'items'}
            </p>
          )}
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/90 text-ink-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-brand group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </div>
  </Link>
);
