'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  BrandButton,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/custom-ui';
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
import { createRole, getPermissions } from '@/lib/actions/admin/roles';
import { type RoleFormData, roleFormSchema } from '@/lib/validations/roles';
import type { Permission } from '@/types/admin';

export function CreateRoleDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: '',
      description: '',
      permission_codes: [],
    },
  });

  useEffect(() => {
    if (!open) return;
    setLoadingPermissions(true);
    getPermissions().then((result) => {
      if (result.success) {
        setPermissions(result.data);
      } else {
        toast.error(result.error.message);
      }
      setLoadingPermissions(false);
    });
  }, [open]);

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) {
      form.reset();
    }
  }

  function togglePermission(code: string) {
    const current = form.getValues('permission_codes');
    const updated = current.includes(code)
      ? current.filter((p) => p !== code)
      : [...current, code];
    form.setValue('permission_codes', updated);
  }

  function onSubmit(data: RoleFormData) {
    startTransition(async () => {
      const result = await createRole(data);
      if (result.success) {
        toast.success('Rol creado correctamente');
        form.reset();
        setOpen(false);
        router.refresh();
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <BrandButton size="sm">Agregar +</BrandButton>
      </DialogTrigger>
      <DialogContent>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4 min-h-0"
        >
          <DialogHeader>
            <DialogTitle>Nuevo Rol</DialogTitle>
            <DialogDescription>Crea un nuevo rol y asigna permisos.</DialogDescription>
          </DialogHeader>

          <DialogBody>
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
                              <FieldLabel
                                htmlFor={`perm-${perm.code}`}
                                className="font-normal"
                              >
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
          </DialogBody>

          <DialogFooter>
            <BrandButton
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancelar
            </BrandButton>
            <SubmitButton
              isLoading={isPending}
              loadingText="Creando..."
              className="w-auto"
            >
              Crear Rol
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
