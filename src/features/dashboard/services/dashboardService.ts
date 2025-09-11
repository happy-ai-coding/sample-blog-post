// Service Layer - handles business logic and API communication
// Does NOT import prisma - only calls APIs

export interface DashboardStats {
  posts: {
    total: number;
    published: number;
    draft: number;
    totalViews: number;
  };
  users?: {
    total: number;
    readers: number;
    writers: number;
    admins: number;
  };
  comments?: {
    total: number;
  };
}

export interface RecentPost {
  id: string;
  title: string;
  slug: string;
  status: string;
  publishedAt: Date | null;
  _count: {
    views: number;
    comments: number;
  };
}

export class DashboardService {
  static async getStats(userId: string, userRole: string): Promise<DashboardStats> {
    try {
      const response = await fetch(`/api/dashboard/stats?userId=${userId}&userRole=${userRole}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard stats');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      return {
        posts: {
          total: 0,
          published: 0,
          draft: 0,
          totalViews: 0,
        },
      };
    }
  }

  static async getRecentPosts(userId: string, userRole: string, limit: number = 5): Promise<RecentPost[]> {
    try {
      const params = new URLSearchParams();
      params.set('userId', userId);
      params.set('userRole', userRole);
      params.set('limit', limit.toString());

      const response = await fetch(`/api/dashboard/recent-posts?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recent posts');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch recent posts:', error);
      return [];
    }
  }

  static async getTopPosts(userId: string, userRole: string, limit: number = 5): Promise<RecentPost[]> {
    try {
      const params = new URLSearchParams();
      params.set('userId', userId);
      params.set('userRole', userRole);
      params.set('limit', limit.toString());

      const response = await fetch(`/api/dashboard/top-posts?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch top posts');
      }

      return response.json();
    } catch (error) {
      console.error('Failed to fetch top posts:', error);
      return [];
    }
  }
}