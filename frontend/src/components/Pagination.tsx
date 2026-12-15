import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PagedResponse, Product } from '../types/product';

interface PaginationProps {
  pageData: PagedResponse<Product> | null;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export function Pagination({ pageData, onPageChange, onSizeChange }: PaginationProps) {
  if (!pageData || pageData.totalElements === 0) {
    return null;
  }

  const start = pageData.page * pageData.size + 1;
  const end = Math.min((pageData.page + 1) * pageData.size, pageData.totalElements);

  return (
    <nav className="pagination-bar" aria-label="Product table pagination">
      <div className="pagination-info">
        Showing <strong>{start}</strong>–<strong>{end}</strong> of{' '}
        <strong>{pageData.totalElements}</strong> products
      </div>

      <div className="pagination-controls">
        <label className="page-size-label">
          Rows:
          <select
            className="select select--compact"
            value={pageData.size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </label>

        <div className="page-buttons">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={pageData.first}
            onClick={() => onPageChange(pageData.page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Prev
          </button>
          <span className="page-indicator">
            Page {pageData.page + 1} of {Math.max(1, pageData.totalPages)}
          </span>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            disabled={pageData.last}
            onClick={() => onPageChange(pageData.page + 1)}
            aria-label="Next page"
          >
            Next
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
}
