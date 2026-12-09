import type {
  ApiErrorData,
  CategorySummary,
  CheckoutPayload,
  Order,
  Product,
  ProductPayload,
} from '../types';

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.replace(/^\uFEFF/, '')
    .trim()
    .replace(/\/$/, '') || '/api';

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const err = payload as ApiErrorData | null;
    const firstFieldError = err?.errors
      ? Object.values(err.errors).flat()[0]
      : undefined;
    throw new ApiError(
      firstFieldError || err?.message || `Request failed (${response.status})`,
      response.status,
      err?.errors
    );
  }

  if (!isJson || payload === null) {
    throw new ApiError(
      'Respons dari server bukan JSON yang valid. Periksa konfigurasi API URL.',
      response.status
    );
  }

  return payload as T;
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  sort?: string;
}

export const api = {
  async getProducts(params?: ProductQueryParams): Promise<Product[]> {
    const qs = new URLSearchParams();
    if (params?.search?.trim()) qs.set('search', params.search.trim());
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.sort) qs.set('sort', params.sort);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await request<{ data: Product[] }>(`/products${query}`);
    return res.data;
  },

  async getCategories(): Promise<CategorySummary[]> {
    const res = await request<{ data: CategorySummary[] }>('/categories');
    return res.data;
  },

  async getProduct(id: number | string): Promise<Product> {
    const res = await request<{ data: Product }>(`/products/${id}`);
    return res.data;
  },

  async createProduct(data: ProductPayload): Promise<Product> {
    const res = await request<{ data: Product }>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async updateProduct(id: number, data: ProductPayload): Promise<Product> {
    const res = await request<{ data: Product }>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deleteProduct(id: number): Promise<void> {
    await request<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  async getOrders(search?: string): Promise<Order[]> {
    const qs = new URLSearchParams();
    if (search?.trim()) qs.set('search', search.trim());
    const query = qs.toString() ? `?${qs.toString()}` : '';
    const res = await request<{ data: Order[] }>(`/orders${query}`);
    return res.data;
  },

  async getOrder(id: number | string): Promise<Order> {
    const res = await request<{ data: Order }>(`/orders/${id}`);
    return res.data;
  },

  async checkout(payload: CheckoutPayload): Promise<Order> {
    const res = await request<{ data: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
