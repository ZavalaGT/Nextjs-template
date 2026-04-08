'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormProvider as Form, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  FormInputField,
  FormPasswordField,
  SubmitButton,
} from '@/components/form-fields';
import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';
import { register } from '@/lib/actions/auth';
import { type RegisterFormData, registerSchema } from '@/lib/validations/auth';

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      name: '',
    },
  });

  async function onSubmit(data: RegisterFormData) {
    setIsLoading(true);

    try {
      const result = await register({
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        name: data.name,
      });

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      toast.success('Cuenta creada exitosamente');
      router.push('/dashboard');
      router.refresh();
    } catch {
      toast.error('Error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthPageTemplate
      title="Crear cuenta"
      description="Ingresa tus datos para registrarte"
      footer={
        <p className="text-muted-foreground">
          Ya tienes cuenta?{' '}
          <Link href="/auth/login" className="text-primary hover:underline">
            Iniciar sesion
          </Link>
        </p>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormInputField
            form={form}
            name="name"
            label="Nombre completo"
            placeholder="Tu nombre"
            autoComplete="name"
            disabled={isLoading}
          />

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

          <SubmitButton isLoading={isLoading} loadingText="Creando cuenta...">
            Crear cuenta
          </SubmitButton>
        </form>
      </Form>
    </AuthPageTemplate>
  );
}
