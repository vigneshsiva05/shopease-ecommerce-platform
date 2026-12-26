import { Star } from 'lucide-react';

export const RatingStars = ({
  rating = 0,
  reviewCount,
  size = 'sm',
  showValue = false,
  className = '',
}) => {
  const rounded = Math.round(Number(rating) * 2) / 2;
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.floor(rounded);
          const half = !filled && star - 0.5 === rounded;
          return (
            <span key={star} className="relative inline-flex">
              <Star className={`${iconSize} text-line-strong`} strokeWidth={1.75} />
              {(filled || half) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: half ? '50%' : '100%' }}
                >
                  <Star
                    className={`${iconSize} fill-status-warning text-status-warning`}
                    strokeWidth={1.75}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showValue && (
        <span className="text-[13px] font-medium text-ink-primary tabular-nums">
          {Number(rating).toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className="text-[12px] text-ink-secondary tabular-nums">({reviewCount})</span>
      )}
    </div>
  );
};
