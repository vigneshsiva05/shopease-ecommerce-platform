import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-[15px] gap-2',
};

export const PrimaryButton = ({
  children,
  className = '',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center rounded-lg bg-brand font-semibold text-white transition-all duration-150 hover:bg-brand-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${SIZE_CLASSES[size]} ${className}`}
    {...props}
  >
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

export const SecondaryButton = ({
  children,
  className = '',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center rounded-lg border border-line-strong bg-surface-card font-semibold text-ink-primary transition-all duration-150 hover:border-ink-primary/40 hover:bg-surface-muted active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 ${SIZE_CLASSES[size]} ${className}`}
    {...props}
  >
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

export const IconButton = ({
  children,
  label,
  className = '',
  type = 'button',
  size = 'md',
  ...props
}) => {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-11 w-11',
  };

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-lg text-ink-primary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
