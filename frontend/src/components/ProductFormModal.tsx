import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ApiError } from '../api/httpClient';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type ProductRequest,
} from '../types/product';
import { formatCategory } from '../utils/formatters';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSubmit: (payload: ProductRequest, editingId?: number) => Promise<void>;
}

interface FormState {
  sku: string;
  name: string;
  description: string;
  price: string;
  stockQuantity: string;
  category: ProductCategory;
  active: boolean;
}

function toInitialForm(product: Product | null): FormState {
  if (!product) {
    return {
      sku: '',
      name: '',
      description: '',
      price: '',
      stockQuantity: '0',
      category: 'ELECTRONICS',
      active: true,
    };
  }
  return {
    sku: product.sku,
    name: product.name,
    description: product.description ?? '',
    price: String(product.price),
    stockQuantity: String(product.stockQuantity),
    category: product.category,
    active: product.active,
  };
}

export function ProductFormModal({
  isOpen,
  editingProduct,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [form, setForm] = useState<FormState>(() => toInitialForm(editingProduct));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(toInitialForm(editingProduct));
      setFieldErrors({});
      setSubmitError(null);
      setSubmitting(false);
    }
  }, [isOpen, editingProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const trimmedSku = form.sku.trim();
    if (!trimmedSku || trimmedSku.length < 2 || trimmedSku.length > 32) {
      errors.sku = 'SKU must be between 2 and 32 characters.';
    } else if (!/^[A-Za-z0-9_-]+$/.test(trimmedSku)) {
      errors.sku = 'SKU may contain only letters, numbers, hyphens, and underscores.';
    }

    const trimmedName = form.name.trim();
    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 120) {
      errors.name = 'Product name must be between 2 and 120 characters.';
    }

    const parsedPrice = Number(form.price);
    if (!form.price.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0.01) {
      errors.price = 'Price must be at least 0.01.';
    }

    const parsedStock = Number(form.stockQuantity);
    if (
      form.stockQuantity.trim() === '' ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      errors.stockQuantity = 'Stock quantity must be a whole number of 0 or greater.';
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const payload: ProductRequest = {
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(Number(form.price).toFixed(2)),
      stockQuantity: Number.parseInt(form.stockQuantity, 10),
      category: form.category,
      active: form.active,
      version: editingProduct?.version,
    };

    try {
      await onSubmit(payload, editingProduct?.id);
      onClose();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setSubmitError('An unexpected error occurred while saving the product.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={() => !submitting && onClose()}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="product-modal-title">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            disabled={submitting}
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="modal-form">
          {submitError && (
            <div className="alert alert--error" role="alert">
              {submitError}
            </div>
          )}

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="product-sku">SKU *</label>
              <input
                id="product-sku"
                type="text"
                className={`input ${fieldErrors.sku ? 'input--error' : ''}`}
                placeholder="e.g. ELEC-1004"
                value={form.sku}
                onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
              />
              {fieldErrors.sku && <span className="field-error">{fieldErrors.sku}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="product-category">Category *</label>
              <select
                id="product-category"
                className={`select ${fieldErrors.category ? 'input--error' : ''}`}
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value as ProductCategory }))
                }
              >
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {formatCategory(category)}
                  </option>
                ))}
              </select>
              {fieldErrors.category && <span className="field-error">{fieldErrors.category}</span>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="product-name">Product Name *</label>
            <input
              id="product-name"
              type="text"
              className={`input ${fieldErrors.name ? 'input--error' : ''}`}
              placeholder="e.g. Ergonomic Wireless Mouse"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="product-price">Price (USD) *</label>
              <input
                id="product-price"
                type="number"
                step="0.01"
                min="0.01"
                className={`input ${fieldErrors.price ? 'input--error' : ''}`}
                placeholder="0.00"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              />
              {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="product-stock">Stock Quantity *</label>
              <input
                id="product-stock"
                type="number"
                step="1"
                min="0"
                className={`input ${fieldErrors.stockQuantity ? 'input--error' : ''}`}
                value={form.stockQuantity}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stockQuantity: e.target.value }))
                }
              />
              {fieldErrors.stockQuantity && (
                <span className="field-error">{fieldErrors.stockQuantity}</span>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="product-description">Description</label>
            <textarea
              id="product-description"
              rows={3}
              className={`textarea ${fieldErrors.description ? 'input--error' : ''}`}
              placeholder="Optional short product specification or notes..."
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
            {fieldErrors.description && (
              <span className="field-error">{fieldErrors.description}</span>
            )}
          </div>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
            />
            <span>Product is active and listed in catalog</span>
          </label>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn--ghost"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
