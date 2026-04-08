import { redirect } from 'next/navigation';

import { AuthProvider } from '@/hooks/use-auth';
import { getSession } from '@/lib/actions/auth';

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session.success) {
    redirect('/auth/login');
  }

  return <AuthProvider>{children}</AuthProvider>;
}
