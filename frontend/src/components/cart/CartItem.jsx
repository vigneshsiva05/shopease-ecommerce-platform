import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { QuantitySelector } from '../common/QuantitySelector';
import { formatCurrency, handleImageError } from '../../utils/formatters';

export const CartItem = ({ item, onUpdateQuantity, onRemove, busy = false }) => {
  const link = `/products/${item.slug || item.productId}`;
  const lineSubtotal = Number(item.price) * Number(item.quantity);

  return (
    <div className="flex flex-col gap-4 border-b border-line py-5 last:border-b-0 sm:flex-row sm:items-center">
      <Link
        to={link}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-muted sm:h-28 sm:w-28"
      >
        <img
          src={item.image}
          alt={item.name}
          onError={handleImageError}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 pr-2">
          {item.category && (
            <p className="text-[12px] font-medium text-ink-secondary">{item.category}</p>
          )}
          <Link
            to={link}
            className="mt-0.5 block font-display text-[16px] font-semibold text-ink-primary transition-colors hover:text-brand"
          >
            {item.name}
          </Link>
          <div className="mt-1 flex items-center gap-2 text-sm text-ink-secondary tabular-nums">
            <span>{formatCurrency(item.price)} each</span>
            {item.stock <= 5 && item.stock > 0 && (
              <span className="rounded bg-status-warning-soft px-1.5 py-0.5 text-[11px] font-medium text-[#946414]">
                Only {item.stock} left
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-6">
          <QuantitySelector
            size="sm"
            value={item.quantity}
            min={1}
            max={item.stock || 99}
            disabled={busy}
            onChange={(next) => onUpdateQuantity(item.productId, next)}
          />

          <div className="min-w-[82px] text-right">
            <p className="font-display text-[16px] font-semibold text-ink-primary tabular-nums">
              {formatCurrency(lineSubtotal)}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => onRemove(item.productId)}
            aria-label={`Remove ${item.name} from cart`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-status-error-soft hover:text-status-error disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
