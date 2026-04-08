import type { Metadata } from 'next';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getRoles } from '@/lib/actions/admin/roles';

import { CreateRoleDialog } from './_components/create-role-dialog';
import { RolesTable } from './_components/roles-table';

export const metadata: Metadata = {
  title: 'Roles',
  description: 'Gestión de roles del sistema.',
  robots: { index: false, follow: false },
};

export default async function AdminRolesPage() {
  const result = await getRoles();

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Roles</h1>
      <Card>
        <CardHeader>
          <CardTitle>Lista de Roles</CardTitle>
          <CardDescription>Gestiona los roles y permisos del sistema.</CardDescription>
          <div className="flex justify-end">
            <CreateRoleDialog />
          </div>
        </CardHeader>
        <CardContent>
          {result.success ? (
            <RolesTable roles={result.data.roles} />
          ) : (
            <p className="text-sm text-destructive">{result.error.message}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
