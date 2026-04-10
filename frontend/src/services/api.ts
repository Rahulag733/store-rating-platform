import axios from 'axios';
import {
  AuthResponse,
  User,
  Store,
  Rating,
  DashboardStats,
  PaginatedResponse,
  PaginationParams,
} from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),

  register: (data: { name: string; email: string; password: string; address?: string }) =>
    api.post<AuthResponse>('/auth/register', data),

  getProfile: () => api.get<User>('/auth/me'),

  getDashboard: () => api.get<DashboardStats>('/auth/dashboard'),
};

export const usersApi = {
  getAll: (params?: PaginationParams) =>
    api.get<PaginatedResponse<User>>('/users', { params }),

  getOne: (id: string) => api.get<User>(`/users/${id}`),

  create: (data: {
    name: string;
    email: string;
    password: string;
    address?: string;
    role?: string;
  }) => api.post<User>('/users', data),

  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch('/users/password', data),

  getMe: () => api.get<User>('/users/me'),
};

export const storesApi = {
  getAll: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Store>>('/stores', { params }),

  getOne: (id: string) => api.get<Store>(`/stores/${id}`),

  create: (data: {
    name: string;
    email: string;
    address?: string;
    ownerName?: string;
    ownerEmail?: string;
    ownerPassword?: string;
  }) => api.post<Store>('/stores', data),

  getMyStore: () => api.get<Store>('/stores/my-store'),

  getMyStoreRatings: () =>
    api.get<{ store: Store; ratings: Rating[] }>('/stores/my-store/ratings'),
};

export const ratingsApi = {
  submit: (storeId: string, value: number) =>
    api.post<Rating>('/ratings/submit', { storeId, value }),

  update: (id: string, value: number) =>
    api.patch<Rating>(`/ratings/${id}`, { value }),
};

export default api;
