import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/features/auth/lib/auth';
import { prisma } from '@/shared/lib/prisma';
import { PostStatus } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const post = await prisma.post.findUnique({
      where: { slug },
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
        comments: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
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

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // Track view (anonymous or authenticated)
    const session = await auth();
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    try {
      await prisma.postView.create({
        data: {
          postId: post.id,
          userId: session?.user?.id,
          ipAddress,
          userAgent,
        },
      });
    } catch (error) {
      // Ignore duplicate view errors
      console.log('View tracking error:', error);
    }

    return NextResponse.json({
      ...post,
      tags: post.tags.map(pt => pt.tag),
    });
  } catch (error) {
    console.error('Get post error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role === 'READER') {
      return NextResponse.json(
        { error: 'Unauthorized - Writer or Admin access required' },
        { status: 403 }
      );
    }

    const { slug } = await params;
    const body = await request.json();

    // Find the post
    const post = await prisma.post.findUnique({
      where: { slug },
      select: {
        id: true,
        authorId: true,
        publishedAt: true,
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // Check permissions
    const canEdit = session.user.role === 'ADMIN' || post.authorId === session.user.id;
    
    if (!canEdit) {
      return NextResponse.json(
        { error: 'Unauthorized - You can only edit your own posts' },
        { status: 403 }
      );
    }

    const {
      title,
      slug: newSlug,
      content,
      excerpt,
      coverImage,
      status,
      categoryId,
      tags = [],
      metaTitle,
      metaDescription,
    } = body;

    // Check if new slug already exists (if slug is being changed)
    if (newSlug && newSlug !== slug) {
      const existingPost = await prisma.post.findUnique({
        where: { slug: newSlug },
      });

      if (existingPost) {
        return NextResponse.json(
          { error: 'A post with this slug already exists' },
          { status: 400 }
        );
      }
    }

    // Update post and tags
    const updatedPost = await prisma.post.update({
      where: { id: post.id },
      data: {
        ...(title !== undefined && { title }),
        ...(newSlug !== undefined && { slug: newSlug }),
        ...(content !== undefined && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(coverImage !== undefined && { coverImage }),
        ...(status !== undefined && { 
          status,
          publishedAt: status === PostStatus.PUBLISHED && !post.publishedAt 
            ? new Date() 
            : undefined,
        }),
        ...(categoryId !== undefined && { categoryId }),
        ...(metaTitle !== undefined && { metaTitle }),
        ...(metaDescription !== undefined && { metaDescription }),
        ...(tags && {
          tags: {
            deleteMany: {},
            create: tags.map((tagId: string) => ({
              tag: {
                connect: { id: tagId },
              },
            })),
          },
        }),
        updatedAt: new Date(),
      },
      include: {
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

    return NextResponse.json({
      ...updatedPost,
      tags: updatedPost.tags.map(pt => pt.tag),
    });
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role === 'READER') {
      return NextResponse.json(
        { error: 'Unauthorized - Writer or Admin access required' },
        { status: 403 }
      );
    }

    const { slug } = await params;

    // Find the post
    const post = await prisma.post.findUnique({
      where: { slug },
      select: {
        id: true,
        authorId: true,
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    // Check permissions
    const canDelete = session.user.role === 'ADMIN' || post.authorId === session.user.id;
    
    if (!canDelete) {
      return NextResponse.json(
        { error: 'Unauthorized - You can only delete your own posts' },
        { status: 403 }
      );
    }

    // Soft delete
    await prisma.post.update({
      where: { id: post.id },
      data: {
        deletedAt: new Date(),
      },
    });

    return NextResponse.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}