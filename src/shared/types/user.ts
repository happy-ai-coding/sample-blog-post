import { Role } from '@prisma/client';

export interface User {
  id: string;
  email: string;
  username: string;
  name?: string;
  avatar?: string;
  bio?: string;
  role: Role;
  isFirstLogin: boolean;
  isActive: boolean;
  emailVerified?: Date;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  _count?: {
    posts: number;
    comments: number;
  };
}

export interface CreateUserData {
  email: string;
  username: string;
  name?: string;
  password: string;
  role?: Role;
  bio?: string;
}

export interface UpdateUserData {
  email?: string;
  username?: string;
  name?: string;
  avatar?: string;
  bio?: string;
  role?: Role;
  isActive?: boolean;
}

export interface UserFilters {
  role?: Role;
  isActive?: boolean;
  search?: string;
  sortBy?: 'name' | 'username' | 'email' | 'createdAt' | 'lastLoginAt';
  sortOrder?: 'asc' | 'desc';
}

export interface UserListResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}