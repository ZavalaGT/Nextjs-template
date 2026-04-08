import { XCircle } from 'lucide-react';
import Link from 'next/link';

import { BrandButton } from '@/components/custom-ui';
import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';

export default function RecoveryPasswordFailurePage() {
  return (
    <AuthPageTemplate
      title="Error al restablecer"
      description="No pudimos restablecer tu contrasena. El enlace puede haber expirado o ser invalido. Por favor solicita uno nuevo."
      icon={<XCircle className="size-8 text-red-600" />}
      variant="error"
    >
      <div className="space-y-3">
        <BrandButton asChild className="w-full">
          <Link href="/auth/forgot-password">Solicitar nuevo enlace</Link>
        </BrandButton>
        <BrandButton asChild variant="outline" className="w-full">
          <Link href="/auth/login">Volver al inicio de sesion</Link>
        </BrandButton>
      </div>
    </AuthPageTemplate>
  );
}
