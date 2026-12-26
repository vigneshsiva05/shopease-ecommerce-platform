const STATUS_STYLES = {
  Pending: 'bg-status-warning-soft text-[#946414] border-[#ECD5A6]',
  Confirmed: 'bg-brand-soft text-brand border-brand-tint',
  Processing: 'bg-[#EEF2F6] text-[#35516B] border-[#CFDCE8]',
  Shipped: 'bg-terracotta-soft text-[#9A5134] border-[#E7C6B9]',
  Delivered: 'bg-status-success-soft text-status-success border-[#B9DFCE]',
  Cancelled: 'bg-status-error-soft text-status-error border-[#EAC0C0]',
  paid: 'bg-status-success-soft text-status-success border-[#B9DFCE]',
  pending: 'bg-status-warning-soft text-[#946414] border-[#ECD5A6]',
  refunded: 'bg-surface-muted text-ink-secondary border-line',
  'In Stock': 'bg-status-success-soft text-status-success border-[#B9DFCE]',
  'Low Stock': 'bg-status-warning-soft text-[#946414] border-[#ECD5A6]',
  'Out of Stock': 'bg-status-error-soft text-status-error border-[#EAC0C0]',
  Active: 'bg-status-success-soft text-status-success border-[#B9DFCE]',
  Inactive: 'bg-surface-muted text-ink-secondary border-line',
};

export const StatusBadge = ({ status, label, className = '' }) => {
  const style = STATUS_STYLES[status] || 'bg-surface-muted text-ink-secondary border-line';
  const text = label || (typeof status === 'string' ? status.charAt(0).toUpperCase() + status.slice(1) : '');
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap ${style} ${className}`}
    >
      {text}
    </span>
  );
};
