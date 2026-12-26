import { AlertCircle, RefreshCw } from 'lucide-react';
import { SecondaryButton } from './Buttons';

export const ErrorState = ({
  title = 'Something went wrong',
  message = 'We could not load this information right now. Please try again.',
  onRetry,
  className = '',
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-2xl border border-[#EAC0C0] bg-status-error-soft/50 px-6 py-12 text-center ${className}`}
    role="alert"
  >
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-status-error shadow-card">
      <AlertCircle className="h-6 w-6" />
    </div>
    <h3 className="font-display text-lg font-bold text-ink-primary">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{message}</p>
    {onRetry && (
      <SecondaryButton onClick={onRetry} className="mt-5">
        <RefreshCw className="h-4 w-4" />
        Try Again
      </SecondaryButton>
    )}
  </div>
);
