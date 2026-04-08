import type { Metadata } from 'next';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Panel de Administracion',
  description: 'Panel exclusivo para administradores.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Panel de Administracion</CardTitle>
          <CardDescription>
            Bienvenido al panel de administracion. Solo usuarios con rol admin pueden ver
            esta pagina.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Aqui puedes gestionar usuarios, configuraciones del sistema y mas.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
