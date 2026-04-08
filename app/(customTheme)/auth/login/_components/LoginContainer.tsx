import { AuthPageTemplate } from '@/components/templates/auth/auth-page-template';

import LoginForm from './forms/LoginForm';

export default function LoginContainer() {
  return (
    <AuthPageTemplate
      title="Iniciar sesion"
      description="Ingresa tus credenciales para acceder a tu cuenta"
    >
      <LoginForm />
    </AuthPageTemplate>
  );
}
