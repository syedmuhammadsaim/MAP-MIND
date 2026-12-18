import { useEffect, useId } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Spinner from './Spinner';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  loading = false,
  onConfirm,
  onCancel
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel?.();
      }}
    >
      <div className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="modal-close" onClick={onCancel} disabled={loading} aria-label="Close dialog">
          <X size={18} />
        </button>
        <div className={`modal-icon ${danger ? 'modal-icon--danger' : ''}`}>
          <AlertTriangle size={21} />
        </div>
        <h2 id={titleId}>{title}</h2>
        {message && <p className="modal-message">{message}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Spinner size={15} className="spinner--light" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
