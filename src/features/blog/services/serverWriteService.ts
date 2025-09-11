// Server-side Write Service - calls database directly for SSR
// Used only by pages for server-side rendering
import { prisma } from '@/shared/lib/prisma';
import { Role, PostStatus } from '@prisma/client';
import type { WriteFormData } from './writeService';

export interface ServerPostForEdit {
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

export class ServerWriteService {
  static async getFormData(): Promise<WriteFormData> {
    try {
      const [categories, tags] = await Promise.all([
        prisma.category.findMany({
          orderBy: { name: 'asc' },
          select: { id: true, name: true, slug: true },
        }),
        prisma.tag.findMany({
          orderBy: { name: 'asc' },
          select: { id: true, name: true, slug: true },
        }),
      ]);

      return { categories, tags };
    } catch (error) {
      console.error('Failed to fetch form data:', error);
      return { categories: [], tags: [] };
    }
  }

  static async getPostForEdit(slug: string, userId: string, userRole: Role): Promise<ServerPostForEdit | null> {
    try {
      const post = await prisma.post.findUnique({
        where: { slug },
        include: {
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
        },
      });

      if (!post) return null;

      // Check permissions
      const canEdit = userRole === Role.ADMIN || post.authorId === userId;
      if (!canEdit) return null;

      return {
        id: post.id,
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt || undefined,
        coverImage: post.coverImage || undefined,
        metaTitle: post.metaTitle || undefined,
        metaDescription: post.metaDescription || undefined,
        status: post.status,
        categoryId: post.categoryId || undefined,
        authorId: post.authorId,
        tags: post.tags.map(pt => pt.tag.id),
      };
    } catch (error) {
      console.error('Failed to fetch post for edit:', error);
      return null;
    }
  }
}