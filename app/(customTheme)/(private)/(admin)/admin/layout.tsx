import { redirect } from 'next/navigation';

import { getUserProfile } from '@/lib/actions/auth';

export default async function AdminHeaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getUserProfile();
  if (!profile.success) {
    redirect('/auth/login');
  }

  return <div className="container mx-auto py-2 md:py-4 px-2">{children}</div>;
}
