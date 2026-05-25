import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8081/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 (unauthenticated) — clear session and redirect to login
// IMPORTANT: Do NOT redirect for /auth/ endpoints (login/register errors must
// surface as rejected promises so the UI can show the error message, not cause
// a redirect loop or swallow the toast notification).
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthEndpoint = requestUrl.startsWith('/auth/');
    const alreadyOnLogin = window.location.pathname === '/login';

    if (error.response?.status === 401 && !isAuthEndpoint && !alreadyOnLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ───────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  forgotPassword: (email) => API.post(`/auth/forgot-password?email=${email}`),
  resetPassword: (token, newPassword) =>
    API.post(`/auth/reset-password?token=${token}&newPassword=${newPassword}`)
};

// ─── Products ───────────────────────────────────────────
export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getById: (id) => API.get(`/products/${id}`),
  search: (q, params) => API.get('/products/search', { params: { q, ...params } }),
  filter: (params) => API.get('/products/filter', { params }),
  getFeatured: () => API.get('/products/featured'),
  getNewArrivals: () => API.get('/products/new-arrivals'),
  getByCategory: (categoryId, params) => API.get(`/products/category/${categoryId}`, { params }),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
  uploadImages: (id, formData) =>
    API.post(`/products/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
};

// ─── Categories ─────────────────────────────────────────
export const categoryAPI = {
  getAll: () => API.get('/categories'),
  getSub: (id) => API.get(`/categories/${id}/sub`),
  create: (data) => API.post('/categories', data),
  update: (id, data) => API.put(`/categories/${id}`, data),
  delete: (id) => API.delete(`/categories/${id}`)
};

// ─── Cart ────────────────────────────────────────────────
export const cartAPI = {
  get: () => API.get('/cart'),
  add: (productId, quantity = 1) => API.post('/cart/add', { productId, quantity }),
  update: (itemId, quantity) => API.put(`/cart/update/${itemId}?quantity=${quantity}`),
  remove: (itemId) => API.delete(`/cart/remove/${itemId}`),
  clear: () => API.delete('/cart/clear'),
  applyCoupon: (code) => API.post(`/cart/apply-coupon?code=${code}`)
};

// ─── Orders ──────────────────────────────────────────────
export const orderAPI = {
  place: (data) => API.post('/orders', data),
  getMyOrders: (params) => API.get('/orders', { params }),
  getById: (id) => API.get(`/orders/${id}`),
  cancel: (id) => API.post(`/orders/${id}/cancel`),
  return: (id) => API.post(`/orders/${id}/return`),
  getAll: (params) => API.get('/orders/admin/all', { params }),
  updateStatus: (id, status) => API.patch(`/orders/admin/${id}/status?status=${status}`)
};

// ─── Payments ────────────────────────────────────────────
export const paymentAPI = {
  createOrder: (orderId) => API.post('/payments/create-order', { orderId }),
  verify: (data) => API.post('/payments/verify', data)
};

// ─── Reviews ─────────────────────────────────────────────
export const reviewAPI = {
  getByProduct: (productId, params) => API.get(`/reviews/product/${productId}`, { params }),
  add: (data) => API.post('/reviews', data),
  delete: (id) => API.delete(`/reviews/${id}`)
};

// ─── Wishlist ────────────────────────────────────────────
export const wishlistAPI = {
  get: () => API.get('/wishlist'),
  add: (productId) => API.post(`/wishlist/add/${productId}`),
  remove: (productId) => API.delete(`/wishlist/${productId}`)
};

// ─── Addresses ───────────────────────────────────────────
export const addressAPI = {
  getAll: () => API.get('/users/addresses'),
  add: (data) => API.post('/users/addresses', data),
  update: (id, data) => API.put(`/users/addresses/${id}`, data),
  delete: (id) => API.delete(`/users/addresses/${id}`)
};

// ─── User Profile ────────────────────────────────────────
export const userAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  changePassword: (data) => API.put('/users/change-password', data)
};

// ─── Admin ───────────────────────────────────────────────
export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getUsers: (params) => API.get('/admin/users', { params }),
  toggleUser: (id) => API.patch(`/admin/users/${id}/toggle`),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getTransactions: (params) => API.get('/admin/transactions', { params })
};

export default API;
