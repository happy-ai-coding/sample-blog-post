// Service Layer - handles business logic and API communication
// Does NOT import prisma - only calls APIs

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  publishedAt: Date | null;
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  author: {
    id: string;
    name?: string;
    username: string;
    avatar?: string;
    bio?: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  tags: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  _count: {
    views: number;
    comments: number;
  };
}

export interface BlogListOptions {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  search?: string;
  sort?: 'newest' | 'oldest' | 'popular';
}

export interface BlogListResponse {
  posts: BlogPost[];
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    _count: { posts: number };
  }>;
  pagination: {
    page: number;
    totalPages: number;
    total: number;
  };
}

export class BlogService {
  static async getBlogPosts(options: BlogListOptions = {}): Promise<BlogListResponse> {
    try {
      const params = new URLSearchParams();
      
      if (options.page) params.set('page', options.page.toString());
      if (options.limit) params.set('limit', options.limit.toString());
      if (options.category) params.set('category', options.category);
      if (options.tag) params.set('tag', options.tag);
      if (options.search) params.set('search', options.search);
      if (options.sort) params.set('sort', options.sort);

      const response = await fetch(`/api/blog?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch blog posts');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch blog posts:', error);
      return {
        posts: [],
        categories: [],
        pagination: { page: 1, totalPages: 0, total: 0 },
      };
    }
  }

  static async getPostBySlug(slug: string): Promise<BlogPost | null> {
    try {
      const response = await fetch(`/api/blog/${slug}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch post');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch post:', error);
      return null;
    }
  }

  static async getRelatedPosts(categoryId: string, currentPostId: string, limit: number = 3): Promise<Array<{
    id: string;
    title: string;
    slug: string;
    excerpt?: string;
    publishedAt: Date;
    author: {
      name?: string;
      username: string;
    };
  }>> {
    try {
      const params = new URLSearchParams();
      params.set('categoryId', categoryId);
      params.set('excludeId', currentPostId);
      params.set('limit', limit.toString());

      const response = await fetch(`/api/blog/related?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch related posts');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch related posts:', error);
      return [];
    }
  }

  static async incrementPostView(slug: string, userId?: string, ipAddress?: string): Promise<void> {
    try {
      await fetch(`/api/blog/${slug}/views`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ipAddress }),
      });
    } catch (error) {
      // Silently fail for view tracking
      console.error('Failed to increment post view:', error);
    }
  }
}