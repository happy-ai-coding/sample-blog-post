// Service Layer - handles business logic and API communication
// Does NOT import prisma - only calls APIs

export type Role = 'READER' | 'WRITER' | 'ADMIN';
export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface PostForEdit {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  status: PostStatus;
  categoryId?: string;
  authorId: string;
  tags: string[];
}

export interface FormSelectData {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  tags: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export class PostEditService {
  static async getPostForEdit(slug: string, userId: string, userRole: Role): Promise<PostForEdit | null> {
    try {
      const params = new URLSearchParams();
      params.set('userId', userId);
      params.set('userRole', userRole);

      const response = await fetch(`/api/posts/edit/${slug}?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        if (response.status === 404 || response.status === 403) {
          return null;
        }
        throw new Error('Failed to fetch post for edit');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch post for edit:', error);
      return null;
    }
  }

  static async getFormSelectData(): Promise<FormSelectData> {
    try {
      const response = await fetch('/api/posts/form-data', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch form data');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch form data:', error);
      return { categories: [], tags: [] };
    }
  }
}