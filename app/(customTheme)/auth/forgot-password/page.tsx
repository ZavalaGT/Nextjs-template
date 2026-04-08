'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { FormProvider as Form, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { BrandButton } from '@/components/custom-ui';
import { FormInputField, SubmitButton } from '@/components/form-fields';
import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';
import { forgotPassword } from '@/lib/actions/auth';
import {
  type ForgotPasswordFormData,
  forgotPasswordSchema,
} from '@/lib/validations/auth';

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(data: ForgotPasswordFormData) {
    setIsLoading(true);

    try {
      const result = await forgotPassword({ email: data.email });

      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      setEmailSent(true);
      toast.success('Correo enviado exitosamente');
    } catch {
      toast.error('Error inesperado. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  }

  if (emailSent) {
    return (
      <AuthPageTemplate
        title="Revisa tu correo"
        description={`Hemos enviado instrucciones para restablecer tu contrasena a ${form.getValues('email')}`}
        icon={<Mail className="text-primary size-8" />}
        footer={
          <Link href="/auth/login" className="text-primary hover:underline">
            Volver al inicio de sesion
          </Link>
        }
      >
        <BrandButton
          variant="outline"
          className="w-full"
          onClick={() => setEmailSent(false)}
        >
          Enviar de nuevo
        </BrandButton>
      </AuthPageTemplate>
    );
  }

  return (
    <AuthPageTemplate
      title="Recuperar contrasena"
      description="Ingresa tu correo electronico y te enviaremos instrucciones para restablecer tu contrasena"
      footer={
        <Link href="/auth/login" className="text-primary hover:underline">
          Volver al inicio de sesion
        </Link>
      }
    >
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

          <SubmitButton isLoading={isLoading} loadingText="Enviando...">
            Enviar instrucciones
          </SubmitButton>
        </form>
      </Form>
    </AuthPageTemplate>
  );
}
