import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AuthFormSkeleton } from '../_components/skeletons';
import LoginContainer from './_components/LoginContainer';

export const metadata: Metadata = {
  title: 'Iniciar Sesión',
  description: 'Accede a tu cuenta para continuar.',
};

export default function LoginPage() {
  return (
    <main>
      <Suspense fallback={<AuthFormSkeleton />}>
        <LoginContainer />
      </Suspense>
    </main>
  );
}
