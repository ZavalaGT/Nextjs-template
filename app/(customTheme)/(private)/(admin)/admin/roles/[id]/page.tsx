import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BrandButton } from '@/components/custom-ui';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getRoleById } from '@/lib/actions/admin/roles';

export const metadata: Metadata = {
  title: 'Detalle de Rol',
  robots: { index: false, follow: false },
};

interface RoleDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function RoleDetailPage({ params }: RoleDetailPageProps) {
  const { id } = await params;
  const result = await getRoleById(id);

  if (!result.success) {
    notFound();
  }

  const role = result.data;

  const permissionsByModule = role.permissions.reduce<
    Record<string, typeof role.permissions>
  >((acc, perm) => {
    const mod = perm.module;
    if (!acc[mod]) acc[mod] = [];
    acc[mod]!.push(perm);
    return acc;
  }, {});

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">{role.name}</h1>
        <div className="flex gap-2">
          <BrandButton variant="outline" size="sm" asChild>
            <Link href="/admin/roles">Volver</Link>
          </BrandButton>
          {!role.is_system && (
            <BrandButton size="sm" asChild>
              <Link href={`/admin/roles/${role.id}/edit`}>Editar</Link>
            </BrandButton>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Información</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Nombre</p>
              <p className="font-medium">
                {role.name}
                {role.is_system && (
                  <Badge variant="outline" className="ml-2">
                    Sistema
                  </Badge>
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Descripción</p>
              <p>{role.description || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Estado</p>
              <Badge variant={role.status === 'active' ? 'default' : 'destructive'}>
                {role.status === 'active' ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Permisos</CardTitle>
            <CardDescription>
              {role.permissions.length} permiso
              {role.permissions.length !== 1 && 's'} asignado
              {role.permissions.length !== 1 && 's'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Object.entries(permissionsByModule).map(([module, perms], idx) => (
              <div key={module}>
                {idx > 0 && <Separator className="my-3" />}
                <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                  {module}
                </p>
                <div className="flex flex-wrap gap-2">
                  {perms.map((perm) => (
                    <Badge key={perm.id} variant="secondary">
                      {perm.name}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
            {role.permissions.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Este rol no tiene permisos asignados.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
