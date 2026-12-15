import { AlertTriangle, X } from 'lucide-react';
import type { Product } from '../types/product';

interface ConfirmDeleteModalProps {
  product: Product | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  product,
  deleting,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!product) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={() => !deleting && onCancel()}>
      <div
        className="modal-card modal-card--sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="danger-icon-wrap">
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <h2 id="delete-modal-title">Delete Product</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close dialog"
            disabled={deleting}
            onClick={onCancel}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="confirm-text">
          Are you sure you want to delete <strong>{product.name}</strong> (
          <code>{product.sku}</code>)? This action removes the product permanently from the
          database.
        </p>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn--ghost"
            disabled={deleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Deleting...' : 'Delete Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
