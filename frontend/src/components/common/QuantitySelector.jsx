import { Minus, Plus } from 'lucide-react';

export const QuantitySelector = ({
  value,
  max = 99,
  min = 1,
  onChange,
  disabled = false,
  size = 'md',
}) => {
  const heightClass = size === 'sm' ? 'h-9' : 'h-11';
  const btnWidth = size === 'sm' ? 'w-8' : 'w-10';

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-line bg-surface-card ${heightClass} ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
        className={`flex h-full ${btnWidth} items-center justify-center rounded-l-lg text-ink-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-ink-tertiary disabled:hover:bg-transparent`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        className="min-w-[34px] px-1 text-center text-sm font-medium text-ink-primary tabular-nums select-none"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
        className={`flex h-full ${btnWidth} items-center justify-center rounded-r-lg text-ink-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-ink-tertiary disabled:hover:bg-transparent`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
