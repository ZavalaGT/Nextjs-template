import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getRoleById } from '@/lib/actions/admin/roles';

import { EditRoleForm } from './_components/edit-role-form';

export const metadata: Metadata = {
  title: 'Editar Rol',
  robots: { index: false, follow: false },
};

interface EditRolePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: EditRolePageProps) {
  const { id } = await params;
  const result = await getRoleById(id);

  if (!result.success) {
    notFound();
  }

  if (result.data.is_system) {
    redirect(`/admin/roles/${id}`);
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Editar Rol</h1>
      <Card>
        <CardHeader>
          <CardTitle>{result.data.name}</CardTitle>
          <CardDescription>Modifica la información y permisos del rol.</CardDescription>
        </CardHeader>
        <CardContent>
          <EditRoleForm role={result.data} />
        </CardContent>
      </Card>
    </div>
  );
}
