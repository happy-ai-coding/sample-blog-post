import { auth } from '@/features/auth/lib/auth';
import { redirect } from 'next/navigation';
import { ServerWriteService } from '@/features/blog/services/serverWriteService';
import { Header } from '@/features/layout/components/Header';
import { PostForm } from '@/features/blog/components/PostForm';

export default async function WritePage() {
  const session = await auth();

  if (!session || session.user.role === 'READER') {
    redirect('/');
  }

  const { categories, tags } = await ServerWriteService.getFormData();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <PostForm
          categories={categories}
          availableTags={tags}
        />
      </div>
    </div>
  );
}