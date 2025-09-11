import { auth } from '@/features/auth/lib/auth';
import { redirect } from 'next/navigation';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';

export default async function ChangePasswordPage() {
  const session = await auth();

  if (!session) {
    redirect('/auth/signin');
  }

  return <ChangePasswordForm isFirstLogin={session.user.isFirstLogin} />;
}