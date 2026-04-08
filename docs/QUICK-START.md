# Inicio Rápido

## Requisitos Previos

- **Node.js** 20.x o superior
- **pnpm** 9.x (`npm install -g pnpm`)

## Instalación

### 1. Clonar e Instalar

```bash
# Clonar el repositorio
git clone <url-del-repo>
cd my-app

# Instalar dependencias
pnpm install
```

### 2. Configurar Variables de Entorno

```bash
# Copiar el archivo de ejemplo
cp .env.example .env.local
```

Editar `.env.local` con tus valores:

```env
# API Backend
NEXT_PUBLIC_API_URL=http://localhost:8000
AUTH_API_URL=http://localhost:8000

# URL base del sitio (para SEO)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Ejecutar en Desarrollo

```bash
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Scripts Disponibles

| Script               | Descripción                           |
| -------------------- | ------------------------------------- |
| `pnpm dev`           | Servidor de desarrollo con hot reload |
| `pnpm build`         | Build de producción                   |
| `pnpm start`         | Iniciar servidor de producción        |
| `pnpm lint`          | Ejecutar ESLint                       |
| `pnpm format`        | Formatear código con Prettier         |
| `pnpm test`          | Ejecutar tests                        |
| `pnpm test:coverage` | Tests con reporte de cobertura        |

## Estructura de Páginas Existentes

```
/                           → Landing page
/auth/login                 → Login
/auth/register              → Registro
/auth/forgot-password       → Recuperar contraseña
/auth/recovery-password     → Restablecer contraseña

# Rutas protegidas por rol
/home                       → Home de usuario (rol: user)
/profile                    → Perfil (todos los roles)
/profile/change_password    → Cambiar contraseña
/profile/change-email       → Cambiar email
/admin/*                    → Panel administrativo (rol: admin)
/admin/dashboard            → Dashboard
/admin/users                → Gestión de usuarios
/admin/roles                → Gestión de roles

# Páginas legales
/privacy                    → Política de privacidad
/terms                      → Términos de servicio
```

## Agregar tu Primera Página

### 1. Crear el archivo

```bash
mkdir -p app/mi-pagina
```

```typescript
// app/mi-pagina/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mi Página',
  description: 'Descripción de mi página',
};

export default function MiPagina() {
  return (
    <main className="container mx-auto py-2 md:py-4">
      <h1 className="text-3xl font-bold">Mi Página</h1>
      <p>Contenido aquí...</p>
    </main>
  );
}
```

### 2. Visitar la página

Ir a [http://localhost:3000/mi-pagina](http://localhost:3000/mi-pagina)

## Usar Componentes UI

Los componentes de shadcn/ui están disponibles en `@/components/ui/`:

```typescript
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MiPagina() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Título</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Escribe algo..." />
        <Button>Enviar</Button>
      </CardContent>
    </Card>
  );
}
```

Ver todos los componentes disponibles en `components/ui/`.

## Crear un Formulario con Validación

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
import { FormInputField, SubmitButton } from '@/components/form-fields';

// 1. Definir schema
const schema = z.object({
  nombre: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
});

type FormData = z.infer<typeof schema>;

// 2. Crear componente
export default function MiFormulario() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { nombre: '', email: '' },
  });

  async function onSubmit(data: FormData) {
    console.log(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormInputField form={form} name="nombre" label="Nombre" />
        <FormInputField form={form} name="email" label="Email" type="email" />
        <SubmitButton>Enviar</SubmitButton>
      </form>
    </Form>
  );
}
```

## Proteger una Ruta

Las rutas `/home`, `/profile` y `/admin` ya están protegidas por el middleware.

Para agregar una nueva ruta protegida, editar `proxy.ts`:

```typescript
const PROTECTED_PATHS = ['/home', '/profile', '/admin', '/mi-nueva-ruta'];
```

Y agregar al matcher:

```typescript
export const config = {
  matcher: [
    // ...rutas existentes
    '/mi-nueva-ruta/:path*',
    '/mi-nueva-ruta',
  ],
};
```

## Siguiente Pasos

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Entender la estructura del proyecto
- [BACKEND-COMMUNICATION.md](./BACKEND-COMMUNICATION.md) - Conectar con el backend
- [TESTING.md](./TESTING.md) - Escribir tests
- [DOCKER.md](./DOCKER.md) - Deploy con Docker
