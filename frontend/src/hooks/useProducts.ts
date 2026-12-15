import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/httpClient';
import { productApi } from '../api/productApi';
import type {
  PagedResponse,
  Product,
  ProductFilters,
  ProductRequest,
  ProductSummary,
} from '../types/product';
import { useDebounce } from './useDebounce';

const DEFAULT_FILTERS: ProductFilters = {
  search: '',
  category: '',
  active: '',
  sort: 'createdAt,desc',
  page: 0,
  size: 10,
};

export function useProducts() {
  const [filters, setFilters] = useState<ProductFilters>(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 300);

  const [pageData, setPageData] = useState<PagedResponse<Product> | null>(null);
  const [summary, setSummary] = useState<ProductSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const refresh = useCallback(() => {
    setRefreshTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const effectiveFilters: ProductFilters = {
      ...filters,
      search: debouncedSearch,
    };

    Promise.all([
      productApi.list(effectiveFilters, controller.signal),
      productApi.summary(controller.signal),
    ])
      .then(([productsResponse, summaryResponse]) => {
        setPageData(productsResponse);
        setSummary(summaryResponse);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof ApiError ? err.message : 'Failed to load products from the server.';
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    debouncedSearch,
    filters.category,
    filters.active,
    filters.sort,
    filters.page,
    filters.size,
    refreshTick,
  ]);

  const updateFilter = useCallback(
    <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 0,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const createProduct = useCallback(
    async (payload: ProductRequest): Promise<Product> => {
      const created = await productApi.create(payload);
      refresh();
      return created;
    },
    [refresh]
  );

  const updateProduct = useCallback(
    async (id: number, payload: ProductRequest): Promise<Product> => {
      const updated = await productApi.update(id, payload);
      refresh();
      return updated;
    },
    [refresh]
  );

  const adjustStock = useCallback(
    async (id: number, newStockQuantity: number): Promise<Product> => {
      const updated = await productApi.updateStock(id, newStockQuantity);
      refresh();
      return updated;
    },
    [refresh]
  );

  const deleteProduct = useCallback(
    async (id: number): Promise<void> => {
      await productApi.remove(id);
      if (pageData && pageData.content.length === 1 && filters.page > 0) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        refresh();
      }
    },
    [pageData, filters.page, refresh]
  );

  return {
    filters,
    products: pageData?.content ?? [],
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
  };
}
