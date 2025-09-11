import { PostStatus } from '@prisma/client';

export interface PostListOptions {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  search?: string;
  sort?: 'newest' | 'oldest' | 'popular';
  status?: PostStatus;
  authorId?: string;
}

export interface CreatePostData {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  categoryId?: string;
  tags?: string[];
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  status: PostStatus;
}

export interface UpdatePostData extends Partial<CreatePostData> {
  id: string;
}

export interface PostListResponse {
  data: any[];
  pagination: {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
  };
}

export class PostService {
  static async getPosts(options: PostListOptions = {}): Promise<PostListResponse> {
    const params = new URLSearchParams();
    
    if (options.page) params.set('page', options.page.toString());
    if (options.limit) params.set('limit', options.limit.toString());
    if (options.category) params.set('category', options.category);
    if (options.tag) params.set('tag', options.tag);
    if (options.search) params.set('search', options.search);
    if (options.sort) params.set('sort', options.sort);
    if (options.status) params.set('status', options.status);
    if (options.authorId) params.set('authorId', options.authorId);

    const response = await fetch(`/api/posts?${params}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch posts');
    }

    return response.json();
  }

  static async getPostBySlug(slug: string): Promise<any> {
    const response = await fetch(`/api/posts/${slug}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Post not found');
      }
      throw new Error('Failed to fetch post');
    }

    return response.json();
  }

  static async createPost(postData: CreatePostData): Promise<any> {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create post');
    }

    return response.json();
  }

  static async updatePost(postData: UpdatePostData): Promise<any> {
    const { id, ...data } = postData;
    
    const response = await fetch(`/api/posts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update post');
    }

    return response.json();
  }

  static async deletePost(id: string): Promise<void> {
    const response = await fetch(`/api/posts/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete post');
    }
  }

  static async publishPost(id: string): Promise<any> {
    return this.updatePost({
      id,
      status: PostStatus.PUBLISHED,
    });
  }

  static async unpublishPost(id: string): Promise<any> {
    return this.updatePost({
      id,
      status: PostStatus.DRAFT,
    });
  }

  static async archivePost(id: string): Promise<any> {
    return this.updatePost({
      id,
      status: PostStatus.ARCHIVED,
    });
  }

  static async incrementViews(slug: string, userId?: string): Promise<void> {
    try {
      await fetch(`/api/posts/${slug}/views`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      // Silently fail for view tracking
      console.error('Failed to increment views:', error);
    }
  }

  private static async apiCall(url: string, method: string, data?: any) {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(data && { body: JSON.stringify(data) }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }
}