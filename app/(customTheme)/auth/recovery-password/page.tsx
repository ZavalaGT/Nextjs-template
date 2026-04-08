import { Suspense } from 'react';

import { AuthFormSkeleton } from '../_components/skeletons';
import RecoveryPasswordForm from './_components/RecoveryPasswordForm';

export default function RecoveryPasswordPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <RecoveryPasswordForm />
    </Suspense>
  );
}
