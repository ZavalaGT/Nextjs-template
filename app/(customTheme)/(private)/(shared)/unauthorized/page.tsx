import type { Metadata } from 'next';
import Link from 'next/link';

import { BrandButton } from '@/components/custom-ui';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getUserProfile } from '@/lib/actions/auth';
import { getRedirectByUserType } from '@/lib/actions/auth/constants';

export const metadata: Metadata = {
  title: 'Acceso Denegado',
  description: 'No tienes permisos para acceder a esta pagina.',
};

export default async function UnauthorizedPage() {
  const profile = await getUserProfile();
  const homeUrl = profile.success
    ? getRedirectByUserType(profile.data.user_type)
    : '/auth/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-8 text-destructive"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m4.9 4.9 14.2 14.2" />
            </svg>
          </div>
          <CardTitle className="text-2xl text-destructive">Acceso Denegado</CardTitle>
          <CardDescription>
            No tienes los permisos necesarios para acceder a esta pagina.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm">
            Si crees que esto es un error, contacta al administrador del sistema.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <BrandButton asChild variant="outline">
              <Link href="/">Ir al inicio</Link>
            </BrandButton>
            <BrandButton asChild>
              <Link href={homeUrl}>Ir a mi portal</Link>
            </BrandButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
