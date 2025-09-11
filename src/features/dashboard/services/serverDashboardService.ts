// Server-side Dashboard Service - calls database directly for SSR
// Used only by pages for server-side rendering
import { prisma } from '@/shared/lib/prisma';
import { Role, PostStatus } from '@prisma/client';
import type { DashboardStats, RecentPost } from './dashboardService';

export class ServerDashboardService {
  static async getStats(userId: string, userRole: Role): Promise<DashboardStats> {
    try {
      if (userRole === Role.ADMIN) {
        // Admin sees all statistics
        const [
          totalPosts,
          publishedPosts,
          draftPosts,
          totalViews,
          totalUsers,
          readers,
          writers,
          admins,
          totalComments,
        ] = await Promise.all([
          prisma.post.count(),
          prisma.post.count({ where: { status: 'PUBLISHED' } }),
          prisma.post.count({ where: { status: 'DRAFT' } }),
          prisma.postView.count(),
          prisma.user.count(),
          prisma.user.count({ where: { role: Role.READER } }),
          prisma.user.count({ where: { role: Role.WRITER } }),
          prisma.user.count({ where: { role: Role.ADMIN } }),
          prisma.comment.count(),
        ]);

        return {
          posts: {
            total: totalPosts,
            published: publishedPosts,
            draft: draftPosts,
            totalViews,
          },
          users: {
            total: totalUsers,
            readers,
            writers,
            admins,
          },
          comments: {
            total: totalComments,
          },
        };
      } else {
        // Writer sees only their own statistics
        const [
          totalPosts,
          publishedPosts,
          draftPosts,
          totalViews,
        ] = await Promise.all([
          prisma.post.count({ where: { authorId: userId } }),
          prisma.post.count({ 
            where: { 
              authorId: userId, 
              status: 'PUBLISHED' 
            } 
          }),
          prisma.post.count({ 
            where: { 
              authorId: userId, 
              status: 'DRAFT' 
            } 
          }),
          prisma.postView.count({
            where: {
              post: { authorId: userId }
            }
          }),
        ]);

        return {
          posts: {
            total: totalPosts,
            published: publishedPosts,
            draft: draftPosts,
            totalViews,
          },
        };
      }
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

  static async getRecentPosts(userId: string, userRole: Role, limit: number = 5): Promise<RecentPost[]> {
    try {
      const where = userRole === Role.ADMIN 
        ? {} 
        : { authorId: userId };

      return await prisma.post.findMany({
        where,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          publishedAt: true,
          _count: {
            select: {
              views: true,
              comments: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('Failed to fetch recent posts:', error);
      return [];
    }
  }

  static async getTopPosts(userId: string, userRole: Role, limit: number = 5): Promise<RecentPost[]> {
    try {
      const where = userRole === Role.ADMIN 
        ? { status: PostStatus.PUBLISHED }
        : { authorId: userId, status: PostStatus.PUBLISHED };

      const posts = await prisma.post.findMany({
        where,
        take: limit,
        orderBy: { views: { _count: 'desc' } },
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          publishedAt: true,
          _count: {
            select: {
              views: true,
              comments: true,
            },
          },
        },
      });

      return posts;
    } catch (error) {
      console.error('Failed to fetch top posts:', error);
      return [];
    }
  }
}