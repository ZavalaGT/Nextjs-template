'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BrandButton } from '@/components/custom-ui';
import { FormInputField, SubmitButton } from '@/components/form-fields';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { getPermissions, updateRole } from '@/lib/actions/admin/roles';
import { type RoleFormData, roleFormSchema } from '@/lib/validations/roles';
import type { Permission, Role } from '@/types/admin';

interface EditRoleFormProps {
  role: Role;
}

export function EditRoleForm({ role }: EditRoleFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(true);

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: role.name,
      description: role.description,
      permission_codes: role.permissions.map((p) => p.code),
    },
  });

  useEffect(() => {
    getPermissions().then((result) => {
      if (result.success) {
        setPermissions(result.data);
      } else {
        toast.error(result.error.message);
      }
      setLoadingPermissions(false);
    });
  }, []);

  function togglePermission(code: string) {
    const current = form.getValues('permission_codes');
    const updated = current.includes(code)
      ? current.filter((p) => p !== code)
      : [...current, code];
    form.setValue('permission_codes', updated);
  }

  function onSubmit(data: RoleFormData) {
    startTransition(async () => {
      const result = await updateRole(role.id, data);
      if (result.success) {
        toast.success('Rol actualizado correctamente');
        router.push(`/admin/roles`);
      } else {
        toast.error(result.error.message);
      }
    });
  }

  const permissionsByModule = permissions.reduce<Record<string, Permission[]>>(
    (acc, permission) => {
      const mod = permission.module;
      if (!acc[mod]) acc[mod] = [];
      acc[mod].push(permission);
      return acc;
    },
    {},
  );

  const selectedPermissions = form.watch('permission_codes');

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>Información del Rol</FieldLegend>
          <FieldGroup>
            <FormInputField
              form={form}
              name="name"
              label="Nombre"
              placeholder="Ej: Editor"
              disabled={isPending}
            />

            <FormInputField
              form={form}
              name="description"
              label="Descripción"
              placeholder="Ej: Puede editar contenido"
              disabled={isPending}
            />
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Permisos</FieldLegend>
          <FieldDescription>
            Selecciona los permisos que tendrá este rol.
          </FieldDescription>
          {loadingPermissions ? (
            <div className="flex items-center justify-center py-4">
              <Spinner />
            </div>
          ) : (
            <ScrollArea className="h-60 rounded-md border p-3">
              {Object.entries(permissionsByModule).map(([module, perms], idx) => (
                <div key={module}>
                  {idx > 0 && <Separator className="my-2" />}
                  <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
                    {module}
                  </p>
                  <div className="space-y-1">
                    {perms.map((perm) => (
                      <Field key={perm.code} orientation="horizontal">
                        <Checkbox
                          id={`perm-${perm.code}`}
                          checked={selectedPermissions.includes(perm.code)}
                          onCheckedChange={() => togglePermission(perm.code)}
                          disabled={isPending}
                        />
                        <FieldLabel htmlFor={`perm-${perm.code}`} className="font-normal">
                          {perm.name}
                        </FieldLabel>
                      </Field>
                    ))}
                  </div>
                </div>
              ))}
            </ScrollArea>
          )}
        </FieldSet>
      </FieldGroup>

      <div className="mt-6 flex gap-2 justify-end">
        <BrandButton
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancelar
        </BrandButton>
        <SubmitButton isLoading={isPending} loadingText="Guardando..." className="w-auto">
          Guardar Cambios
        </SubmitButton>
      </div>
    </form>
  );
}
