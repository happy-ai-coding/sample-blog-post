import { notFound, redirect } from 'next/navigation';
import { auth } from '@/features/auth/lib/auth';
import { ServerWriteService } from '@/features/blog/services/serverWriteService';
import { Header } from '@/features/layout/components/Header';
import { PostForm } from '@/features/blog/components/PostForm';

interface EditPostPageProps {
  params: Promise<{ slug: string }>;
}


export default async function EditPostPage({ params }: EditPostPageProps) {
  const session = await auth();

  if (!session || session.user.role === 'READER') {
    redirect('/');
  }

  const { slug } = await params;
  const post = await ServerWriteService.getPostForEdit(slug, session.user.id, session.user.role);

  if (!post) {
    notFound();
  }

  const { categories, tags } = await ServerWriteService.getFormData();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <PostForm
          initialData={{
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt || '',
            content: post.content,
            categoryId: post.categoryId || '',
            tags: post.tags,
            coverImage: post.coverImage || '',
            metaTitle: post.metaTitle || '',
            metaDescription: post.metaDescription || '',
            status: post.status,
          }}
          postId={post.id}
          categories={categories}
          availableTags={tags}
        />
      </div>
    </div>
  );
}