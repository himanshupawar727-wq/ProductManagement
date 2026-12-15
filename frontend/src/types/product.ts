export const PRODUCT_CATEGORIES = [
  'ELECTRONICS',
  'CLOTHING',
  'HOME_KITCHEN',
  'BOOKS',
  'SPORTS',
  'OTHER',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  category: ProductCategory;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface ProductRequest {
  sku: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  category: ProductCategory;
  active: boolean;
  version?: number;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ProductSummary {
  totalProducts: number;
  activeProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  totalInventoryValue: number;
}

export interface ProductFilters {
  search: string;
  category: ProductCategory | '';
  active: '' | 'true' | 'false';
  sort: string;
  page: number;
  size: number;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string>;
}
