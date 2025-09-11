import { Role } from '@prisma/client';
import { UserFilters, UserListResponse, CreateUserData, UpdateUserData } from '@/shared/types/user';

export class UserService {
  static async getUsers(
    filters: UserFilters & { page?: number; limit?: number } = {}
  ): Promise<UserListResponse> {
    const { page = 1, limit = 10, ...filterParams } = filters;
    
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (filterParams.role) params.set('role', filterParams.role);
    if (filterParams.isActive !== undefined) params.set('isActive', filterParams.isActive.toString());
    if (filterParams.search) params.set('search', filterParams.search);
    if (filterParams.sortBy) params.set('sortBy', filterParams.sortBy);
    if (filterParams.sortOrder) params.set('sortOrder', filterParams.sortOrder);

    const response = await fetch(`/api/users?${params}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch users');
    }

    return response.json();
  }

  static async getUserById(id: string) {
    const response = await fetch(`/api/users/${id}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch user');
    }

    return response.json();
  }

  static async createUser(userData: CreateUserData) {
    const response = await fetch('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create user');
    }

    return response.json();
  }

  static async updateUser(id: string, userData: UpdateUserData) {
    const response = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update user');
    }

    return response.json();
  }

  static async deleteUser(id: string) {
    const response = await fetch(`/api/users/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete user');
    }

    return response.json();
  }

  static async toggleUserStatus(id: string, isActive: boolean) {
    return this.updateUser(id, { isActive });
  }

  static async updateUserRole(id: string, role: Role) {
    return this.updateUser(id, { role });
  }
}