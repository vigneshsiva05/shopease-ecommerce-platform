import { formatCurrency, getDiscountPercent } from '../../utils/formatters';

export const PriceDisplay = ({
  price,
  originalPrice,
  size = 'md',
  showDiscount = false,
  className = '',
}) => {
  const discount = getDiscountPercent(price, originalPrice);

  const priceClass = {
    sm: 'text-sm font-semibold',
    md: 'text-[15px] font-semibold',
    lg: 'text-2xl font-bold font-display',
  }[size];

  const origClass = {
    sm: 'text-xs',
    md: 'text-[13px]',
    lg: 'text-base',
  }[size];

  return (
    <div className={`inline-flex flex-wrap items-baseline gap-2 ${className}`}>
      <span className={`${priceClass} text-ink-primary tabular-nums`}>
        {formatCurrency(price)}
      </span>
      {discount > 0 && (
        <span className={`${origClass} text-ink-secondary line-through tabular-nums`}>
          {formatCurrency(originalPrice)}
        </span>
      )}
      {showDiscount && discount > 0 && (
        <span className="rounded-md bg-terracotta-soft px-2 py-0.5 text-xs font-semibold text-terracotta">
          Save {discount}%
        </span>
      )}
    </div>
  );
};
