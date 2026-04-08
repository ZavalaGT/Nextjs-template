import type { Metadata } from 'next';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getUsers } from '@/lib/actions/admin/users';

import { UsersTable } from './_components/users-table';

export const metadata: Metadata = {
  title: 'Usuarios',
  description: 'Gestión de usuarios del sistema.',
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const result = await getUsers();

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Usuarios</h1>
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>
            Gestiona los usuarios del sistema. Puedes ver, editar o bloquear usuarios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result.success ? (
            <UsersTable users={result.data.users} />
          ) : (
            <p className="text-sm text-destructive">{result.error.message}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
