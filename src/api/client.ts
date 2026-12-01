import type {
  CafeLocation,
  CartState,
  CheckoutInput,
  DomainEvent,
  Order,
  Product,
  ServiceMetrics,
  UserProfile,
} from '../types/commerce';

// Auth token is kept strictly in JS memory (never persisted to localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;
const sessionCartId = `cs_${Math.random().toString(36).slice(2, 12)}`;

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Cart-Id': sessionCartId,
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryAuthToken) {
    headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed with status ${response.status}`;
    const err = new Error(message) as Error & { fieldErrors?: Record<string, string> };
    if (payload?.fieldErrors) {
      err.fieldErrors = payload.fieldErrors;
    }
    throw err;
  }

  return payload as T;
}

export const catalogApi = {
  list(params?: { category?: string; search?: string; sort?: string }) {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return apiRequest<{ products: Product[]; categories: string[]; totalCount: number }>(
      `/api/catalog/products${qs ? `?${qs}` : ''}`,
    );
  },
  get(id: string) {
    return apiRequest<{ product: Product }>(`/api/catalog/products/${encodeURIComponent(id)}`);
  },
};

export const cartApi = {
  get() {
    return apiRequest<CartState>('/api/cart');
  },
  addItem(productId: string, variantId: string, quantity = 1) {
    return apiRequest<CartState>('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, variantId, quantity }),
    });
  },
  updateQuantity(key: string, quantity: number) {
    return apiRequest<CartState>(`/api/cart/items/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  },
  removeItem(key: string) {
    return apiRequest<CartState>(`/api/cart/items/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    });
  },
  applyPromo(code: string) {
    return apiRequest<CartState>('/api/cart/promo', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },
};

export const orderApi = {
  list() {
    return apiRequest<{ orders: Order[] }>('/api/orders');
  },
  create(input: CheckoutInput) {
    return apiRequest<{ order: Order }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },
  advanceStatus(orderId: string) {
    return apiRequest<{ order: Order }>(`/api/orders/${encodeURIComponent(orderId)}/advance`, {
      method: 'PATCH',
    });
  },
};

export const authApi = {
  register(name: string, email: string, password: string) {
    return apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },
  login(email: string, password: string) {
    return apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  logout() {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },
};

export const inventoryApi = {
  list() {
    return apiRequest<{
      items: Array<{
        productId: string;
        sku: string;
        name: string;
        category: string;
        stock: number;
        status: string;
      }>;
    }>('/api/inventory');
  },
  restock(productId: string, quantity: number) {
    return apiRequest<{ productId: string; sku: string; stock: number }>('/api/inventory/restock', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  },
};

export const notificationApi = {
  locations() {
    return apiRequest<{ locations: CafeLocation[] }>('/api/notifications/locations');
  },
  sendContact(name: string, email: string, message: string) {
    return apiRequest<{ ticketId: string; message: string }>('/api/notifications/contact', {
      method: 'POST',
      body: JSON.stringify({ name, email, message }),
    });
  },
};

export const gatewayApi = {
  health() {
    return apiRequest<{
      gateway: string;
      status: string;
      uptimeSeconds: number;
      services: ServiceMetrics[];
    }>('/api/gateway/health');
  },
  events() {
    return apiRequest<{ events: DomainEvent[] }>('/api/gateway/events');
  },
};
