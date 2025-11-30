import apiClient from '../config/api';
import type { Product } from '../types/product';

// ============================================
// PRODUCTS API
// ============================================
export const productsApi = {
  // Get all products
  getAll: async (): Promise<Product[]> => {
    const response = await apiClient.get('/api/products');
    return response.data;
  },

  // Get single product by ID
  getById: async (id: string | number): Promise<Product> => {
    const response = await apiClient.get(`/api/products/${id}`);
    return response.data;
  },

  // Create new product
  create: async (product: Partial<Product>): Promise<{ id: number }> => {
    const response = await apiClient.post('/api/products', product);
    return response.data;
  },

  // Update existing product
  update: async (id: string | number, product: Partial<Product>): Promise<{ updated: boolean }> => {
    const response = await apiClient.put(`/api/products/${id}`, product);
    return response.data;
  },

  // Delete product
  delete: async (id: string | number): Promise<{ deleted: boolean }> => {
    const response = await apiClient.delete(`/api/products/${id}`);
    return response.data;
  },
};

// ============================================
// ORDERS API
// ============================================
export interface OrderItem {
  product_id: number;
  quantity: number;
}

export interface CreateOrderPayload {
  items: OrderItem[];
  customer_id?: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  shipping?: number;
  discount?: number;
  payment_method?: string;
  payment_status?: string;
  status?: string;
}

export interface Order {
  id: number;
  customer_id?: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  order_code?: string;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  payment_method?: string;
  payment_status?: string;
  created_at: string;
  updated_at: string;
  items?: any[];
}

export const ordersApi = {
  // Get all orders
  getAll: async (): Promise<Order[]> => {
    const response = await apiClient.get('/api/orders');
    return response.data;
  },

  // Get single order with items
  getById: async (id: string | number): Promise<Order> => {
    const response = await apiClient.get(`/api/orders/${id}`);
    return response.data;
  },

  // Create new order (auto-calculates totals, updates stock)
  create: async (payload: CreateOrderPayload): Promise<{ id: number; subtotal: number; tax: number; total: number }> => {
    const response = await apiClient.post('/api/orders', payload);
    return response.data;
  },
};

// ============================================
// CUSTOMERS API
// ============================================
export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export const customersApi = {
  // Get all customers (mapped to backend users endpoints)
  getAll: async (): Promise<Customer[]> => {
    const response = await apiClient.get('/api/users');
    return response.data;
  },

  // Get single customer (user)
  getById: async (id: string | number): Promise<Customer> => {
    const response = await apiClient.get(`/api/users/${id}`);
    return response.data;
  },

  // Create customer (user)
  create: async (customer: Partial<Customer>): Promise<any> => {
    const response = await apiClient.post('/api/users', customer);
    return response.data;
  },

  // Update customer (user)
  update: async (id: string | number, customer: Partial<Customer>): Promise<any> => {
    const response = await apiClient.put(`/api/users/${id}`, customer);
    return response.data;
  },

  // Delete customer (user)
  delete: async (id: string | number): Promise<any> => {
    const response = await apiClient.delete(`/api/users/${id}`);
    return response.data;
  },
};

// ============================================
// DASHBOARD API
// ============================================
export interface DashboardStats {
  total_sales: number;
  low_stock_count: number;
  total_products: number;
  orders_today: number;
  weekly_sales: Record<string, number>;
  weekly_orders: Record<string, number>;
  category_sales: Record<string, number>;
  recent_orders: any[];
  low_stock_alerts: any[];
}

export const dashboardApi = {
  // Get dashboard statistics
  getStats: async (): Promise<DashboardStats> => {
    const response = await apiClient.get('/api/dashboard');
    return response.data;
  },
};

// ============================================
// AUTHENTICATION API
// ============================================
export interface LoginCredentials {
  email: string;
  password: string;
  loginRole?: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const authApi = {
  // Login
  login: async (credentials: LoginCredentials): Promise<AuthUser> => {
    // Backend API login endpoint lives under /api/auth/login and returns { user }
    const response = await apiClient.post('/api/auth/login', credentials);
    return response.data.user;
  },

  // Register
  register: async (payload: { name: string; email: string; role: string; password: string; confirmPassword: string; }): Promise<AuthUser> => {
    const response = await apiClient.post('/api/auth/register', payload);
    return response.data.user;
  },

  // Logout
  logout: async (): Promise<void> => {
    await apiClient.post('/api/auth/logout');
  },

  // Get current user
  getCurrentUser: async (): Promise<AuthUser> => {
    const response = await apiClient.get('/api/auth/me');
    return response.data;
  },

  // Send verification code
  sendVerificationCode: async (email: string, name?: string): Promise<{ message: string; success: boolean }> => {
    const response = await apiClient.post('/api/auth/send-verification-code', { email, name });
    return response.data;
  },

  // Verify code
  verifyCode: async (email: string, code: string): Promise<{ message: string; success: boolean }> => {
    const response = await apiClient.post('/api/auth/verify-code', { email, code });
    return response.data;
  },
};

// ============================================
// LOCATION API
// ============================================
export const locationApi = {
  save: async (payload: { lat: string; lng: string; address: string }) => {
    const response = await apiClient.post('/shop/save-location', payload);
    return response.data;
  },
};

// ============================================
// CATEGORIES API
// ============================================
export interface Category {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export const categoriesApi = {
  // Get all categories
  getAll: async (): Promise<Category[]> => {
    const response = await apiClient.get('/api/categories');
    return response.data;
  },

  // Create new category
  create: async (payload: { name: string; description?: string }): Promise<{ id: number; name: string; description: string; message: string }> => {
    const response = await apiClient.post('/api/categories', payload);
    return response.data;
  },

  // Delete category
  delete: async (id: number): Promise<{ deleted: boolean; message: string }> => {
    const response = await apiClient.delete(`/api/categories/${id}`);
    return response.data;
  },
};

// ============================================
// REVIEWS API
// ============================================
export interface Review {
  id: number;
  product_id: number;
  user_id?: number;
  customer_id?: number;
  rating: number;
  title?: string;
  comment?: string;
  is_verified_purchase: boolean;
  is_approved: boolean;
  likes_count: number;
  created_at: string;
  updated_at?: string;
  user_name?: string;
  user_email?: string;
}

export interface RatingSummary {
  average_rating: number;
  total_reviews: number;
  five_star: number;
  four_star: number;
  three_star: number;
  two_star: number;
  one_star: number;
}

export interface ReviewsResponse {
  reviews: Review[];
  summary: RatingSummary;
}

export interface CreateReviewPayload {
  product_id: number;
  user_id?: number;
  customer_id?: number;
  rating: number;
  title?: string;
  comment?: string;
}

export const reviewsApi = {
  // Get all reviews for a product with rating summary
  getByProduct: async (productId: number): Promise<ReviewsResponse> => {
    const response = await apiClient.get(`/api/reviews/product/${productId}`);
    return response.data;
  },

  // Get single review by ID
  getById: async (id: number): Promise<Review> => {
    const response = await apiClient.get(`/api/reviews/${id}`);
    return response.data;
  },

  // Check if user has already reviewed a product
  checkUserReview: async (productId: number, userId: number): Promise<{ has_reviewed: boolean; review?: Review }> => {
    const response = await apiClient.get(`/api/reviews/check/${productId}/${userId}`);
    return response.data;
  },

  // Check eligibility to review (requires completed purchase)
  checkEligibility: async (productId: number, userId: number): Promise<{ eligible: boolean }> => {
    const response = await apiClient.get(`/api/reviews/eligible/${productId}/${userId}`);
    return response.data;
  },

  // Create new review
  create: async (payload: CreateReviewPayload): Promise<{ id: number; message: string }> => {
    const response = await apiClient.post('/api/reviews', payload);
    return response.data;
  },

  // Update existing review
  update: async (id: number, payload: { rating: number; title?: string; comment?: string }): Promise<{ updated: boolean; message: string }> => {
    const response = await apiClient.put(`/api/reviews/${id}`, payload);
    return response.data;
  },

  // Delete review
  delete: async (id: number): Promise<{ deleted: boolean; message: string }> => {
    const response = await apiClient.delete(`/api/reviews/${id}`);
    return response.data;
  },

  // Toggle review approval (admin only)
  toggleApproval: async (id: number): Promise<{ is_approved: boolean; message: string }> => {
    const response = await apiClient.post(`/api/reviews/${id}/approve`);
    return response.data;
  },

  // Like/unlike a review
  toggleLike: async (id: number, userId: number): Promise<{ liked: boolean; likes_count: number; message: string }> => {
    const response = await apiClient.post(`/api/reviews/${id}/like`, { user_id: userId });
    return response.data;
  },

  // Check if user liked a review
  checkLiked: async (id: number, userId: number): Promise<{ liked: boolean }> => {
    const response = await apiClient.get(`/api/reviews/${id}/liked/${userId}`);
    return response.data;
  },
};

// Export all APIs
export default {
  products: productsApi,
  orders: ordersApi,
  customers: customersApi,
  dashboard: dashboardApi,
  auth: authApi,
  location: locationApi,
  categories: categoriesApi,
  reviews: reviewsApi,
};
