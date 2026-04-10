export enum UserRole {
  ADMIN = 'admin',
  NORMAL_USER = 'normal_user',
  STORE_OWNER = 'store_owner',
}

export interface User {
  id: string;
  name: string;
  email: string;
  address?: string;
  role: UserRole;
  storeId?: string;
  store?: Store;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address?: string;
  averageRating?: number;
  userRating?: number | null;
  totalRatings?: number;
  owner?: User;
  ratings?: Rating[];
  createdAt: string;
  updatedAt: string;
}

export interface Rating {
  id: string;
  value: number;
  userId: string;
  storeId: string;
  user?: User;
  store?: Store;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
  name?: string;
  email?: string;
  address?: string;
  role?: string;
}
