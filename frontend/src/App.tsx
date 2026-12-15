import { useCallback, useEffect, useState } from 'react';
import { Boxes, Database, RefreshCw } from 'lucide-react';
import { ApiError } from './api/httpClient';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { FilterBar } from './components/FilterBar';
import { Pagination } from './components/Pagination';
import { ProductFormModal } from './components/ProductFormModal';
import { ProductTable } from './components/ProductTable';
import { StatsCards } from './components/StatsCards';
import { Toast, type ToastMessage } from './components/Toast';
import { useProducts } from './hooks/useProducts';
import type { Product, ProductRequest } from './types/product';

export function App() {
  const {
    filters,
    products,
    pageData,
    summary,
    loading,
    error,
    updateFilter,
    resetFilters,
    refresh,
    createProduct,
    updateProduct,
    adjustStock,
    deleteProduct,
  } = useProducts();

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [adjustingId, setAdjustingId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload: ProductRequest, editingId?: number) => {
    if (editingId !== undefined) {
      await updateProduct(editingId, payload);
      showToast('success', `Updated "${payload.name}".`);
    } else {
      await createProduct(payload);
      showToast('success', `Added "${payload.name}" to the catalog.`);
    }
  };

  const handleAdjustStock = async (product: Product, nextQuantity: number) => {
    setAdjustingId(product.id);
    try {
      await adjustStock(product.id, nextQuantity);
      showToast('success', `Stock for "${product.name}" set to ${nextQuantity}.`);
    } catch (err: unknown) {
      const message = err instanceof ApiError ? err.message : 'Failed to update stock.';
      showToast('error', message);
    } finally {
      setAdjustingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      showToast('success', `Deleted "${deletingProduct.name}".`);
      setDeletingProduct(null);
    } catch (err: unknown) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete product.';
      showToast('error', message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-badge" aria-hidden="true">
            <Boxes size={22} />
          </div>
          <div>
            <h1>Product Management</h1>
            <p>Spring Boot 4 + React Inventory Console backed by H2</p>
          </div>
        </div>

        <div className="header-actions">
          <a
            href="/api/v1/products"
            target="_blank"
            rel="noreferrer"
            className="btn btn--ghost btn--sm"
            title="Inspect REST JSON endpoint (via Vite dev proxy)"
          >
            <Database size={15} aria-hidden="true" />
            API JSON
          </a>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </header>

      <main className="app-main">
        <StatsCards summary={summary} loading={loading} />

        {error && (
          <div className="alert alert--error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={refresh}>
              Retry
            </button>
          </div>
        )}

        <FilterBar
          filters={filters}
          onFilterChange={updateFilter}
          onReset={resetFilters}
          onAddClick={handleOpenCreate}
        />

        <ProductTable
          products={products}
          loading={loading}
          adjustingId={adjustingId}
          onEdit={handleOpenEdit}
          onDelete={setDeletingProduct}
          onAdjustStock={handleAdjustStock}
        />

        <Pagination
          pageData={pageData}
          onPageChange={(page) => updateFilter('page', page)}
          onSizeChange={(size) => updateFilter('size', size)}
        />
      </main>

      <ProductFormModal
        isOpen={formOpen}
        editingProduct={editingProduct}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteModal
        product={deletingProduct}
        deleting={deleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
