import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { PostStatus } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'all'; // all, posts, users, tags
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!query || query.length < 2) {
      return NextResponse.json({
        posts: [],
        users: [],
        tags: [],
        categories: [],
      });
    }

    const searchResults: any = {};

    // Search posts
    if (type === 'all' || type === 'posts') {
      const posts = await prisma.post.findMany({
        where: {
          AND: [
            { status: PostStatus.PUBLISHED },
            { deletedAt: null },
            {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { excerpt: { contains: query, mode: 'insensitive' } },
                { content: { contains: query, mode: 'insensitive' } },
              ],
            },
          ],
        },
        take: limit,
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
          category: {
            select: {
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
        orderBy: {
          publishedAt: 'desc',
        },
      });
      searchResults.posts = posts;
    }

    // Search users
    if (type === 'all' || type === 'users') {
      const users = await prisma.user.findMany({
        where: {
          AND: [
            { isActive: true },
            {
              OR: [
                { name: { contains: query, mode: 'insensitive' } },
                { username: { contains: query, mode: 'insensitive' } },
                { bio: { contains: query, mode: 'insensitive' } },
              ],
            },
          ],
        },
        take: limit,
        select: {
          id: true,
          name: true,
          username: true,
          avatar: true,
          bio: true,
          role: true,
          _count: {
            select: {
              posts: true,
            },
          },
        },
      });
      searchResults.users = users;
    }

    // Search tags
    if (type === 'all' || type === 'tags') {
      const tags = await prisma.tag.findMany({
        where: {
          name: { contains: query, mode: 'insensitive' },
        },
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          _count: {
            select: {
              posts: true,
            },
          },
        },
      });
      searchResults.tags = tags;
    }

    // Search categories
    if (type === 'all' || type === 'categories') {
      const categories = await prisma.category.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
        take: limit,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          _count: {
            select: {
              posts: true,
            },
          },
        },
      });
      searchResults.categories = categories;
    }

    return NextResponse.json(searchResults);
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}