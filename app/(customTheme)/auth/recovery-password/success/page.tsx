import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

import { BrandButton } from '@/components/custom-ui';
import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';

export default function RecoveryPasswordSuccessPage() {
  return (
    <AuthPageTemplate
      title="Contrasena actualizada"
      description="Tu contrasena ha sido actualizada exitosamente. Ya puedes iniciar sesion con tu nueva contrasena."
      icon={<CheckCircle className="size-8 text-green-600" />}
      variant="success"
    >
      <BrandButton asChild className="w-full">
        <Link href="/auth/login">Iniciar sesion</Link>
      </BrandButton>
    </AuthPageTemplate>
  );
}
