import { Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Product } from '../types/product';
import { formatCategory, formatCurrency, formatDate, getStockBadge } from '../utils/formatters';

interface ProductTableProps {
  products: Product[];
  loading: boolean;
  adjustingId: number | null;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onAdjustStock: (product: Product, nextQuantity: number) => void;
}

export function ProductTable({
  products,
  loading,
  adjustingId,
  onEdit,
  onDelete,
  onAdjustStock,
}: ProductTableProps) {
  if (loading && products.length === 0) {
    return (
      <div className="table-card table-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading products...</p>
      </div>
    );
  }

  if (!loading && products.length === 0) {
    return (
      <div className="table-card table-state">
        <p className="empty-title">No products match your filters</p>
        <p className="empty-subtitle">
          Try clearing your search criteria or add a new product to the catalog.
        </p>
      </div>
    );
  }

  return (
    <div className={`table-card ${loading ? 'table-card--loading' : ''}`}>
      <div className="table-scroll">
        <table className="product-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th className="text-right">Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Updated</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stockBadge = getStockBadge(product.stockQuantity);
              const isBusy = adjustingId === product.id;

              return (
                <tr key={product.id}>
                  <td>
                    <div className="product-cell">
                      <span className="product-name">{product.name}</span>
                      {product.description && (
                        <span className="product-desc">{product.description}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <code className="sku-pill">{product.sku}</code>
                  </td>
                  <td>
                    <span className="category-pill">{formatCategory(product.category)}</span>
                  </td>
                  <td className="text-right font-mono">{formatCurrency(product.price)}</td>
                  <td>
                    <div className="stock-control">
                      <button
                        type="button"
                        className="icon-btn icon-btn--xs"
                        aria-label={`Decrease stock for ${product.name}`}
                        disabled={isBusy || product.stockQuantity <= 0}
                        onClick={() => onAdjustStock(product, product.stockQuantity - 1)}
                      >
                        <Minus size={12} aria-hidden="true" />
                      </button>
                      <span className="stock-qty" title="Current stock quantity">
                        {product.stockQuantity}
                      </span>
                      <button
                        type="button"
                        className="icon-btn icon-btn--xs"
                        aria-label={`Increase stock for ${product.name}`}
                        disabled={isBusy}
                        onClick={() => onAdjustStock(product, product.stockQuantity + 1)}
                      >
                        <Plus size={12} aria-hidden="true" />
                      </button>
                      <span className={`badge badge--${stockBadge.variant}`}>
                        {stockBadge.label}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-dot ${product.active ? 'is-active' : 'is-inactive'}`}>
                      {product.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-muted">{formatDate(product.updatedAt)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Edit ${product.name}`}
                        title="Edit product"
                        onClick={() => onEdit(product)}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        aria-label={`Delete ${product.name}`}
                        title="Delete product"
                        onClick={() => onDelete(product)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
