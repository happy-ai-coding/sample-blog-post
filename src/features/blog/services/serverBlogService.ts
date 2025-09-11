// Server-side Blog Service - calls database directly for SSR
// Used only by pages for server-side rendering
import { prisma } from '@/shared/lib/prisma';
import { PostStatus } from '@prisma/client';
import type { BlogPost, BlogListOptions, BlogListResponse } from './blogService';

export class ServerBlogService {
  static async getBlogPosts(options: BlogListOptions = {}): Promise<BlogListResponse> {
    try {
      const page = options.page || 1;
      const limit = options.limit || 12;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {
        status: PostStatus.PUBLISHED,
        deletedAt: null,
      };

      if (options.category) {
        where.category = { slug: options.category };
      }

      if (options.tag) {
        where.tags = { some: { tag: { slug: options.tag } } };
      }

      if (options.search) {
        where.OR = [
          { title: { contains: options.search, mode: 'insensitive' } },
          { excerpt: { contains: options.search, mode: 'insensitive' } },
        ];
      }

      // Build order by clause
      let orderBy: any = {};
      switch (options.sort) {
        case 'oldest':
          orderBy = { publishedAt: 'asc' };
          break;
        case 'popular':
          orderBy = { views: { _count: 'desc' } };
          break;
        default:
          orderBy = { publishedAt: 'desc' };
      }

      const [posts, total, categories] = await Promise.all([
        prisma.post.findMany({
          where,
          skip,
          take: limit,
          orderBy,
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            publishedAt: true,
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            _count: {
              select: {
                views: true,
                comments: true,
              },
            },
          },
        }),
        prisma.post.count({ where }),
        prisma.category.findMany({
          where: {
            posts: {
              some: {
                status: PostStatus.PUBLISHED,
                deletedAt: null,
              },
            },
          },
          select: {
            id: true,
            name: true,
            slug: true,
            _count: {
              select: {
                posts: {
                  where: {
                    status: PostStatus.PUBLISHED,
                    deletedAt: null,
                  },
                },
              },
            },
          },
          orderBy: { name: 'asc' },
        }),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        posts: posts.filter(post => post.publishedAt) as BlogPost[],
        categories,
        pagination: {
          page,
          totalPages,
          total,
        },
      };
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
      const post = await prisma.post.findUnique({
        where: {
          slug,
          status: PostStatus.PUBLISHED,
          deletedAt: null,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              username: true,
              avatar: true,
              bio: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          tags: {
            include: {
              tag: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
          _count: {
            select: {
              views: true,
              comments: true,
            },
          },
        },
      });

      if (post) {
        return {
          ...post,
          tags: post.tags.map(pt => pt.tag),
        } as BlogPost;
      }

      return null;
    } catch (error) {
      console.error('Failed to fetch post:', error);
      return null;
    }
  }

  static async getRelatedPosts(categoryId: string, currentPostId: string, limit: number = 3): Promise<Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    publishedAt: Date | null;
    author: {
      name: string | null;
      username: string;
    };
  }>> {
    try {
      return await prisma.post.findMany({
        where: {
          categoryId,
          id: { not: currentPostId },
          status: PostStatus.PUBLISHED,
          deletedAt: null,
        },
        take: limit,
        orderBy: {
          publishedAt: 'desc',
        },
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          publishedAt: true,
          author: {
            select: {
              name: true,
              username: true,
            },
          },
        },
      });
    } catch (error) {
      console.error('Failed to fetch related posts:', error);
      return [];
    }
  }
}