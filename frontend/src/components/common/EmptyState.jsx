import { Link } from 'react-router-dom';
import { PrimaryButton } from './Buttons';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  className = '',
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface-card px-6 py-16 text-center ${className}`}
  >
    {Icon && (
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-brand">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </div>
    )}
    <h3 className="font-display text-xl font-bold text-ink-primary">{title}</h3>
    {description && (
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">{description}</p>
    )}
    {actionLabel && actionTo && (
      <Link to={actionTo} className="mt-6">
        <PrimaryButton>{actionLabel}</PrimaryButton>
      </Link>
    )}
    {actionLabel && !actionTo && onAction && (
      <PrimaryButton onClick={onAction} className="mt-6">
        {actionLabel}
      </PrimaryButton>
    )}
  </div>
);
