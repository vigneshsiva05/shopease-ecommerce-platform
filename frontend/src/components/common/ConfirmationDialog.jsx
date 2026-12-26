import { Modal } from './Modal';
import { SecondaryButton } from './Buttons';
import { Loader2 } from 'lucide-react';

export const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal open={open} onClose={loading ? undefined : onClose} title={title} maxWidth="max-w-md">
    <p className="text-sm leading-relaxed text-ink-secondary">{message}</p>
    <div className="mt-6 flex items-center justify-end gap-3">
      <SecondaryButton onClick={onClose} disabled={loading} size="md">
        {cancelLabel}
      </SecondaryButton>
      <button
        type="button"
        onClick={onConfirm}
        disabled={loading}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
          variant === 'danger'
            ? 'bg-status-error hover:bg-[#b03e3e]'
            : 'bg-brand hover:bg-brand-hover'
        }`}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {confirmLabel}
      </button>
    </div>
  </Modal>
);
