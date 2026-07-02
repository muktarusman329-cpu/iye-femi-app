const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  count?: number;
}

export interface Food {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  featured: boolean;
  prepTime: number;
}

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  items: Array<{
    food: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  totalAmount: number;
  paymentMethod: 'paystack' | 'cod';
  paymentStatus: string;
  status: 'pending' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  statusHistory: Array<{ status: string; timestamp: string }>;
  createdAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  token?: string;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; phone: string; password: string; address?: string }) =>
      request<User>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      request<User>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    profile: () => request<User>('/auth/profile'),
  },
  foods: {
    getAll: (params?: { category?: string; featured?: boolean; available?: string }) => {
      const query = new URLSearchParams();
      if (params?.category) query.set('category', params.category);
      if (params?.featured) query.set('featured', 'true');
      if (params?.available) query.set('available', params.available);
      return request<Food[]>(`/foods?${query}`);
    },
    getById: (id: string) => request<Food>(`/foods/${id}`),
    getCategories: () => request<string[]>('/foods/categories'),
    create: (body: Partial<Food>) => request<Food>('/foods', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<Food>) =>
      request<Food>(`/foods/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/foods/${id}`, { method: 'DELETE' }),
  },
  orders: {
    create: (body: Record<string, unknown>) =>
      request<Order>('/orders', { method: 'POST', body: JSON.stringify(body) }),
    getById: (id: string) => request<Order>(`/orders/${id}`),
    getMy: () => request<Order[]>('/orders/my'),
    getAll: (status?: string) =>
      request<Order[]>(`/orders/admin/all${status ? `?status=${status}` : ''}`),
    updateStatus: (id: string, status: string) =>
      request<Order>(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
    getSummary: () =>
      request<{
        totalRevenue: number;
        totalOrders: number;
        delivered: number;
        pending: number;
        preparing: number;
        todayRevenue: number;
        todayOrders: number;
      }>('/orders/summary'),
  },
  payments: {
    initialize: (body: { email: string; amount: number; orderId: string }) =>
      request<{ authorization_url: string; reference: string }>('/payments/initialize', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    verify: (reference: string) =>
      request<{ verified: boolean; order: Order }>(`/payments/verify?reference=${reference}`),
  },
  promos: {
    validate: (body: { code: string; subtotal: number }) =>
      request<{
        code: string;
        discountType: 'percentage' | 'fixed';
        discountValue: number;
        discountAmount: number;
      }>('/promos/validate', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  chat: {
    getMessages: (sessionId: string) =>
      request<Array<{ _id: string; content: string; sender: string; senderName: string; createdAt: string }>>(
        `/chat/${sessionId}`
      ),
    send: (body: { sessionId: string; content: string; sender: string; senderName: string }) =>
      request<{ _id: string; content: string; sender: string; createdAt: string }>('/chat', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getSessions: () =>
      request<Array<{ _id: string; lastMessage: string; senderName: string; unread: number }>>('/chat/sessions'),
  },
};

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
}

export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('chatSessionId');
  if (!id) {
    id = `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem('chatSessionId', id);
  }
  return id;
}
