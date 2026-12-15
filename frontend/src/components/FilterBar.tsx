import { Plus, RotateCcw, Search } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
  type ProductFilters,
} from '../types/product';
import { formatCategory } from '../utils/formatters';

interface FilterBarProps {
  filters: ProductFilters;
  onFilterChange: <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => void;
  onReset: () => void;
  onAddClick: () => void;
}

export function FilterBar({
  filters,
  onFilterChange,
  onReset,
  onAddClick,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' || filters.category !== '' || filters.active !== '';

  return (
    <section className="toolbar" aria-label="Product filters and actions">
      <div className="toolbar-controls">
        <div className="search-field">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="input input--search"
            placeholder="Search by name, SKU, or description..."
            aria-label="Search products"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
        </div>

        <select
          className="select"
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => onFilterChange('category', e.target.value as ProductCategory | '')}
        >
          <option value="">All Categories</option>
          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {formatCategory(category)}
            </option>
          ))}
        </select>

        <select
          className="select"
          aria-label="Filter by status"
          value={filters.active}
          onChange={(e) => onFilterChange('active', e.target.value as '' | 'true' | 'false')}
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>

        <select
          className="select"
          aria-label="Sort products"
          value={filters.sort}
          onChange={(e) => onFilterChange('sort', e.target.value)}
        >
          <option value="createdAt,desc">Newest First</option>
          <option value="name,asc">Name (A–Z)</option>
          <option value="price,asc">Price (Low to High)</option>
          <option value="price,desc">Price (High to Low)</option>
          <option value="stockQuantity,asc">Stock (Low to High)</option>
          <option value="stockQuantity,desc">Stock (High to Low)</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn--ghost" onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <button type="button" className="btn btn--primary" onClick={onAddClick}>
        <Plus size={16} aria-hidden="true" />
        Add Product
      </button>
    </section>
  );
}
