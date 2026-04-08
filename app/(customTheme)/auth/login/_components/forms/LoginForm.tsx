'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { FormProvider as Form, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  FormInputField,
  FormPasswordField,
  SubmitButton,
} from '@/components/form-fields';
import { login } from '@/lib/actions/auth';
import { getRedirectByUserType } from '@/lib/actions/auth/constants';
import { type LoginFormData, loginSchema } from '@/lib/validations/auth';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const callbackUrl = searchParams.get('callbackUrl');

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);

    try {
      const result = await login(data);

      if (!result.success) {
        toast.error(result.error.message || 'Error al iniciar sesión');
        return;
      }

      toast.success('Inicio de sesion exitoso');
      const redirectTo = callbackUrl || getRedirectByUserType(result.data.user_type);
      router.push(redirectTo);
    } catch {
      toast.error('Error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormInputField
          form={form}
          name="email"
          label="Correo electronico"
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          disabled={isLoading}
        />

        <FormPasswordField
          form={form}
          name="password"
          label="Contrasena"
          autoComplete="current-password"
          disabled={isLoading}
          labelAction={
            <Link
              href="/auth/forgot-password"
              className="text-muted-foreground hover:text-primary text-sm"
            >
              Olvidaste tu contrasena?
            </Link>
          }
        />

        <SubmitButton isLoading={isLoading} loadingText="Iniciando sesion...">
          Iniciar sesion
        </SubmitButton>

        <p className="text-muted-foreground text-center text-sm">
          No tienes cuenta?{' '}
          <Link href="/auth/register" className="text-primary hover:underline">
            Registrate
          </Link>
        </p>
      </form>
    </Form>
  );
}
