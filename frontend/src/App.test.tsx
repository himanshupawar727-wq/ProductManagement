import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { productApi } from './api/productApi';
import type { PagedResponse, Product, ProductSummary } from './types/product';

vi.mock('./api/productApi', () => ({
  productApi: {
    list: vi.fn(),
    summary: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStock: vi.fn(),
    remove: vi.fn(),
  },
}));

const sampleProduct: Product = {
  id: 1,
  sku: 'ELEC-1001',
  name: 'Wireless Headphones',
  description: 'Noise-canceling Bluetooth headphones',
  price: 199.99,
  stockQuantity: 15,
  category: 'ELECTRONICS',
  active: true,
  createdAt: '2026-12-15T10:00:00Z',
  updatedAt: '2026-12-15T10:00:00Z',
  version: 0,
};

const emptyPage: PagedResponse<Product> = {
  content: [],
  page: 0,
  size: 10,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
};

const sampleSummary: ProductSummary = {
  totalProducts: 1,
  activeProducts: 1,
  lowStockCount: 0,
  outOfStockCount: 0,
  totalInventoryValue: 2999.85,
};

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(productApi.list).mockResolvedValue({
      ...emptyPage,
      content: [sampleProduct],
      totalElements: 1,
      totalPages: 1,
    });
    vi.mocked(productApi.summary).mockResolvedValue(sampleSummary);
  });

  it('renders inventory stats and product table', async () => {
    render(<App />);

    expect(await screen.findByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getByText('ELEC-1001')).toBeInTheDocument();
    expect(screen.getByText('$2,999.85')).toBeInTheDocument();
  });

  it('opens modal, validates input, and creates a new product', async () => {
    const user = userEvent.setup();
    vi.mocked(productApi.create).mockResolvedValue({
      ...sampleProduct,
      id: 2,
      sku: 'BOOK-2001',
      name: 'Effective Java',
      category: 'BOOKS',
    });

    render(<App />);
    await screen.findByText('Wireless Headphones');

    await user.click(screen.getByRole('button', { name: /add product/i }));
    await user.type(screen.getByLabelText(/sku \*/i), 'BOOK-2001');
    await user.type(screen.getByLabelText(/product name \*/i), 'Effective Java');
    await user.selectOptions(screen.getByLabelText(/category \*/i), 'BOOKS');
    await user.type(screen.getByLabelText(/price \(usd\) \*/i), '45.00');
    await user.clear(screen.getByLabelText(/stock quantity \*/i));
    await user.type(screen.getByLabelText(/stock quantity \*/i), '12');

    await user.click(screen.getByRole('button', { name: /create product/i }));

    await waitFor(() => {
      expect(productApi.create).toHaveBeenCalledWith({
        sku: 'BOOK-2001',
        name: 'Effective Java',
        description: '',
        price: 45,
        stockQuantity: 12,
        category: 'BOOKS',
        active: true,
        version: undefined,
      });
    });
  });

  it('confirms before deleting a product', async () => {
    const user = userEvent.setup();
    vi.mocked(productApi.remove).mockResolvedValue(undefined);

    render(<App />);
    await screen.findByText('Wireless Headphones');

    await user.click(screen.getByRole('button', { name: /delete wireless headphones/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete product/i }));

    await waitFor(() => {
      expect(productApi.remove).toHaveBeenCalledWith(1);
    });
  });
});
