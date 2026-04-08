import type { Metadata } from 'next';

import { getSession, getUserProfile } from '@/lib/actions/auth';

import ProfileContent from './_components/ProfileContent';

export const metadata: Metadata = {
  title: 'Mi Perfil',
  description: 'Gestiona tu perfil y configuracion de cuenta.',
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const session = await getSession();
  if (!session.success) {
    return null;
  }

  const profile = await getUserProfile();
  if (!profile.success) {
    return null;
  }

  return <ProfileContent user={profile.data} />;
}
