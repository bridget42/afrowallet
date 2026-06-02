import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = __DEV__
  ? 'http://10.0.2.2:3000'   // Android emulator → localhost
  : 'https://your-production-url.com';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach stored session cookie / token
api.interceptors.request.use(async config => {
  const token = await SecureStore.getItemAsync('aw_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      await SecureStore.deleteItemAsync('aw_token');
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authService = {
  register:  (data) => api.post('/api/auth/register', data),
  login:     (data) => api.post('/api/auth/login', data),
  verifyOTP: (data) => api.post('/api/auth/verify-otp', data),
  sendOTP:   (data) => api.post('/api/auth/send-otp', data),
  resetPin:  (data) => api.post('/api/auth/reset-pin', data),
  getMe:     ()     => api.get('/api/auth/me'),
};

// ── Payments ──────────────────────────────────────────────────────────────────
export const paymentService = {
  transfer: (data) => api.post('/api/payments/transfer', data),
  qrPay:    (data) => api.post('/api/payments/qr-pay', data),
  deposit:  (data) => api.post('/api/payments/deposit', data),
  withdraw: (data) => api.post('/api/payments/withdraw', data),
};

// ── Wallet ────────────────────────────────────────────────────────────────────
export const walletService = {
  getBalance:  ()     => api.get('/api/wallet/balance'),
  linkAccount: (data) => api.post('/api/wallet/link-account', data),
};

// ── QR ────────────────────────────────────────────────────────────────────────
export const qrService = {
  getMyQR:   ()     => api.get('/api/qr/my-qr'),
  generate:  (data) => api.post('/api/qr/generate', data),
  validate:  (data) => api.post('/api/qr/validate', data),
};

// ── Transactions ──────────────────────────────────────────────────────────────
export const txService = {
  getAll:     (params) => api.get('/api/transactions', { params }),
  getSummary: (params) => api.get('/api/transactions/summary', { params }),
  getOne:     (ref)    => api.get(`/api/transactions/${ref}`),
};

export default api;
