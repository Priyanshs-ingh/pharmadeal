import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://pharma.stuxnet.icu/v1';

const TOKEN_KEY = 'pd_auth_token';
const USER_KEY = 'pd_user';

class ApiService {
  constructor() {
    this.token = null;
  }

  async init() {
    this.token = await AsyncStorage.getItem(TOKEN_KEY);
  }

  async setAuth(token, user) {
    this.token = token;
    await AsyncStorage.setItem(TOKEN_KEY, token);
    if (user) await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  async clearAuth() {
    this.token = null;
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  }

  async getUser() {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  async request(method, path, body, opts = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const config = { method, headers };
    if (body && method !== 'GET') config.body = JSON.stringify(body);

    const url = `${BASE_URL}${path}`;
    const res = await fetch(url, config);
    const json = await res.json();

    if (!res.ok) {
      const err = new Error(json?.error?.message || 'Request failed');
      err.code = json?.error?.code;
      err.status = res.status;
      err.details = json?.error?.details;
      throw err;
    }

    return json;
  }

  get(path) { return this.request('GET', path); }
  post(path, body) { return this.request('POST', path, body); }
  put(path, body) { return this.request('PUT', path, body); }
  del(path) { return this.request('DELETE', path); }

  // Auth
  register(data) { return this.post('/auth/register', data); }
  login(email, password, fcm_token) { return this.post('/auth/login', { email, password, fcm_token }); }
  sendOtp(email, purpose) { return this.post('/auth/send-otp', { email, purpose }); }
  verifyOtp(email, otp, purpose) { return this.post('/auth/verify-otp', { email, otp, purpose }); }
  forgotPassword(email) { return this.post('/auth/forgot-password', { email }); }
  resetPassword(email, otp, new_password) { return this.post('/auth/reset-password', { email, otp, new_password }); }

  // Subscription
  getSubscriptionStatus() { return this.get('/subscription/status'); }
  getPlans() { return this.get('/subscription/plans'); }
  subscribe(plan_id) { return this.post('/subscription/subscribe', { plan_id, payment_method: 'online' }); }
  renewSubscription(plan_id) { return this.post('/subscription/renew', { plan_id, payment_method: 'online' }); }

  // Retailer
  getHomeBanners() { return this.get('/retailer/home/banners'); }
  getTopDeals(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.get(`/retailer/home/top-deals${qs ? '?' + qs : ''}`);
  }
  getBoughtFrom() { return this.get('/retailer/home/bought-from'); }
  getRecentlyViewed() { return this.get('/retailer/home/recently-viewed'); }
  getCategories() { return this.get('/retailer/home/categories'); }
  searchDeals(params) {
    const qs = new URLSearchParams(params).toString();
    return this.get(`/retailer/search?${qs}`);
  }
  getSearchSuggestions(q) { return this.get(`/retailer/search/suggestions?q=${encodeURIComponent(q)}`); }
  getDealDetail(dealId) { return this.get(`/retailer/deals/${dealId}`); }
  getDistributorProfile(id) { return this.get(`/retailer/distributors/${id}`); }
  getFavourites() { return this.get('/retailer/favourites'); }
  addFavourite(entity_type, entity_id) { return this.post('/retailer/favourites', { entity_type, entity_id }); }
  removeFavourite(id) { return this.del(`/retailer/favourites/${id}`); }
  getRetailerProfile() { return this.get('/retailer/profile'); }
  updateRetailerProfile(data) { return this.put('/retailer/profile', data); }
  getNotifications(is_read) {
    const qs = is_read !== undefined ? `?is_read=${is_read}` : '';
    return this.get(`/retailer/notifications${qs}`);
  }
  markNotificationRead(id) { return this.put(`/retailer/notifications/${id}/read`); }
  markAllNotificationsRead() { return this.put('/retailer/notifications/read-all'); }

  // Distributor
  getDistributorBanners() { return this.get('/distributor/home/banners'); }
  getDistributorStats() { return this.get('/distributor/home/stats'); }
  getFrequentBuyers() { return this.get('/distributor/home/frequent-buyers'); }
  createDeal(data) { return this.post('/distributor/deals', data); }
  getMyDeals(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.get(`/distributor/deals${qs ? '?' + qs : ''}`);
  }
  getMyDeal(dealId) { return this.get(`/distributor/deals/${dealId}`); }
  updateDeal(dealId, data) { return this.put(`/distributor/deals/${dealId}`, data); }
  deleteDeal(dealId) { return this.del(`/distributor/deals/${dealId}`); }
  getDistributorOrders(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.get(`/distributor/orders${qs ? '?' + qs : ''}`);
  }
  getDistributorOrder(orderId) { return this.get(`/distributor/orders/${orderId}`); }
  confirmOrder(orderId) { return this.put(`/distributor/orders/${orderId}/confirm`); }
  rejectOrder(orderId, reason) { return this.put(`/distributor/orders/${orderId}/reject`, { reason }); }
  packOrder(orderId) { return this.put(`/distributor/orders/${orderId}/pack`); }
  shipOrder(orderId, data) { return this.put(`/distributor/orders/${orderId}/ship`, data); }
  deliverOrder(orderId) { return this.put(`/distributor/orders/${orderId}/deliver`); }
  getDistributorProfileData() { return this.get('/distributor/profile'); }
  updateDistributorProfile(data) { return this.put('/distributor/profile', data); }
  getInventory() { return this.get('/distributor/inventory'); }
  updateStock(dealId, stock) { return this.put(`/distributor/inventory/${dealId}/stock`, { available_stock: stock }); }

  // Utils
  lookupPincode(pincode) { return this.get(`/utils/pincode/${pincode}`); }
  verifyGst(gstin) { return this.get(`/utils/verify-gst/${gstin}`); }
  autocomplete(q) { return this.get(`/utils/medicines/autocomplete?q=${encodeURIComponent(q)}`); }
}

export const api = new ApiService();
