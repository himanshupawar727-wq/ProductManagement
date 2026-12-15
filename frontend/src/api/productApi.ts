import { request } from './httpClient';
import type {
  PagedResponse,
  Product,
  ProductFilters,
  ProductRequest,
  ProductSummary,
} from '../types/product';

const BASE_PATH = '/api/v1/products';

export const productApi = {
  list(filters: ProductFilters, signal?: AbortSignal): Promise<PagedResponse<Product>> {
    const params = new URLSearchParams();
    if (filters.search.trim()) {
      params.set('search', filters.search.trim());
    }
    if (filters.category) {
      params.set('category', filters.category);
    }
    if (filters.active !== '') {
      params.set('active', filters.active);
    }
    params.set('page', String(filters.page));
    params.set('size', String(filters.size));
    params.set('sort', filters.sort);

    return request<PagedResponse<Product>>(`${BASE_PATH}?${params.toString()}`, { signal });
  },

  summary(signal?: AbortSignal): Promise<ProductSummary> {
    return request<ProductSummary>(`${BASE_PATH}/summary`, { signal });
  },

  getById(id: number): Promise<Product> {
    return request<Product>(`${BASE_PATH}/${id}`);
  },

  create(payload: ProductRequest): Promise<Product> {
    return request<Product>(BASE_PATH, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: number, payload: ProductRequest): Promise<Product> {
    return request<Product>(`${BASE_PATH}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  updateStock(id: number, stockQuantity: number): Promise<Product> {
    return request<Product>(`${BASE_PATH}/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stockQuantity }),
    });
  },

  remove(id: number): Promise<void> {
    return request<void>(`${BASE_PATH}/${id}`, {
      method: 'DELETE',
    });
  },
};
