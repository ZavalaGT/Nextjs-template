'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { FormProvider as Form, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BrandButton } from '@/components/custom-ui';
import { FormPasswordField, SubmitButton } from '@/components/form-fields';
import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';
import { resetPassword } from '@/lib/actions/auth';
import { type ResetPasswordFormData, resetPasswordSchema } from '@/lib/validations/auth';

export default function RecoveryPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const token = searchParams.get('token') || '';

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token,
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data: ResetPasswordFormData) {
    setIsLoading(true);

    try {
      const result = await resetPassword({
        token: data.token,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      toast.success('Contrasena actualizada exitosamente');
      router.push('/auth/recovery-password/success');
    } catch {
      toast.error('Error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }

  if (!token) {
    return (
      <AuthPageTemplate
        title="Enlace invalido"
        description="El enlace de recuperacion es invalido o ha expirado. Por favor solicita uno nuevo."
        variant="error"
      >
        <BrandButton asChild className="w-full">
          <Link href="/auth/forgot-password">Solicitar nuevo enlace</Link>
        </BrandButton>
      </AuthPageTemplate>
    );
  }

  return (
    <AuthPageTemplate
      title="Nueva contrasena"
      description="Ingresa tu nueva contrasena para restablecer el acceso a tu cuenta"
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormPasswordField
            form={form}
            name="password"
            label="Nueva contrasena"
            autoComplete="new-password"
            disabled={isLoading}
          />

          <FormPasswordField
            form={form}
            name="confirmPassword"
            label="Confirmar contrasena"
            autoComplete="new-password"
            disabled={isLoading}
          />

          <SubmitButton isLoading={isLoading} loadingText="Guardando...">
            Guardar nueva contrasena
          </SubmitButton>
        </form>
      </Form>
    </AuthPageTemplate>
  );
}
