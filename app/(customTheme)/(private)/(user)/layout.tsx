import { redirect } from 'next/navigation';

import { getUserProfile } from '@/lib/actions/auth';
import { logger } from '@/lib/logger';

const ALLOWED_USER_TYPES = ['user'];

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const profile = await getUserProfile();
  if (!profile.success) {
    redirect('/auth/login');
  }

  if (!ALLOWED_USER_TYPES.includes(profile.data.user_type)) {
    logger.warn(
      `[UserLayout] Access denied — user_type: "${profile.data.user_type}", required: ${ALLOWED_USER_TYPES.join(' | ')}`,
    );
    redirect('/unauthorized');
  }

  return <>{children}</>;
}
