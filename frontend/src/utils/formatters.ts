import type { ProductCategory } from '../types/product';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return dateFormatter.format(date);
}

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  ELECTRONICS: 'Electronics',
  CLOTHING: 'Clothing',
  HOME_KITCHEN: 'Home & Kitchen',
  BOOKS: 'Books',
  SPORTS: 'Sports',
  OTHER: 'Other',
};

export function formatCategory(category: ProductCategory): string {
  return CATEGORY_LABELS[category] ?? category;
}

export function getStockBadge(stockQuantity: number): {
  label: string;
  variant: 'success' | 'warning' | 'danger';
} {
  if (stockQuantity <= 0) {
    return { label: 'Out of Stock', variant: 'danger' };
  }
  if (stockQuantity <= 10) {
    return { label: 'Low Stock', variant: 'warning' };
  }
  return { label: 'In Stock', variant: 'success' };
}
