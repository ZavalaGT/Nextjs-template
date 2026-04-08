# Arquitectura del Proyecto

## Estructura de Carpetas

```
my-app/
├── app/                          # Next.js App Router (páginas y API routes)
│   ├── (customTheme)/            # Grupo de rutas con tema personalizado
│   │   ├── auth/                 # Páginas de autenticación
│   │   │   ├── login/            # Login con formulario
│   │   │   ├── register/         # Registro
│   │   │   ├── forgot-password/  # Recuperar contraseña
│   │   │   └── recovery-password/# Restablecer contraseña
│   │   ├── (private)/            # Páginas protegidas por roles
│   │   │   ├── (admin)/          # Panel administrativo
│   │   │   │   └── admin/        # /admin, /admin/dashboard, /admin/users, /admin/roles
│   │   │   ├── (user)/           # Portal de usuarios
│   │   │   │   └── home/         # /home
│   │   │   └── (shared)/         # Rutas compartidas entre roles
│   │   │       ├── profile/      # /profile, /profile/change_password, /profile/change-email
│   │   │       └── unauthorized/ # /unauthorized
│   │   └── layout.tsx            # Layout con tema personalizado
│   ├── (legal)/                  # Grupo de rutas legales
│   │   ├── privacy/
│   │   └── terms/
│   ├── api/auth/                 # API Routes (login, logout, refresh, register, session)
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   ├── error.tsx                 # Error boundary
│   └── not-found.tsx             # Página 404
│
├── components/                   # Componentes React
│   ├── ui/                       # Componentes shadcn/ui (no modificar directamente)
│   ├── custom-ui/                # Componentes custom (BrandButton, ResponsiveDialog)
│   ├── form-fields/              # Componentes de formulario reutilizables
│   ├── templates/                # Templates de páginas
│   │   ├── auth/                 # AuthPageTemplate
│   │   ├── dashboard/            # DashboardShell, DashboardPage, DashboardSidebar
│   │   ├── page/                 # PageTemplate, PageHeader, PageSection
│   │   └── private/              # PrivateShell (sidebar + nav por rol)
│   ├── role-gate.tsx             # RoleGate, AdminOnly, UserOnly
│   ├── session-expiry-dialog.tsx # Diálogo de sesión expirada
│   └── error-boundary.tsx        # Error boundary global
│
├── hooks/                        # Custom hooks
│   ├── use-auth.tsx              # AuthProvider, useAuth, useRole, useRequireAuth, useRequireRole
│   ├── use-theme-custom.tsx      # Tema personalizable por cookie
│   ├── use-session-monitor.ts    # Monitor de expiración de sesión
│   ├── use-activity-tracker.ts   # Tracker de actividad del usuario
│   ├── use-roles-permissions.tsx # Hook de permisos por rol
│   └── use-mobile.ts            # Hook responsive
│
├── lib/                          # Lógica de negocio y utilidades
│   ├── actions/auth/             # Server Actions de autenticación
│   │   ├── login.ts              # Login
│   │   ├── register.ts           # Registro
│   │   ├── logout.ts             # Logout
│   │   ├── session.ts            # Gestión de sesión
│   │   ├── profile.ts            # Perfil de usuario
│   │   ├── password.ts           # Cambio/reset de contraseña
│   │   ├── refresh.ts            # Refresh token
│   │   ├── jwt.ts                # Utilidades JWT
│   │   ├── constants.ts          # Constantes de auth
│   │   └── utils.ts              # Utilidades compartidas
│   ├── actions/admin/            # Server Actions de admin
│   │   ├── users.ts              # CRUD de usuarios
│   │   └── roles.ts              # CRUD de roles
│   ├── api/                      # Cliente HTTP para backend
│   │   ├── client.ts             # API client con fetch
│   │   ├── errors.ts             # Tipos de error
│   │   └── fetch-interceptor.ts  # Interceptor de fetch
│   ├── validations/              # Schemas de Zod
│   │   ├── auth/                 # Validaciones de auth (login, register, passwords)
│   │   ├── roles/                # Validaciones de roles
│   │   └── fields/               # Validaciones de campos reutilizables
│   ├── core/                     # Utilidades core
│   │   ├── error/                # Manejo de errores
│   │   ├── interfaces/           # Interfaces HTTP
│   │   └── utils/                # Formateo de fechas
│   ├── sanitize.ts               # Sanitización de inputs
│   ├── rate-limit.ts             # Rate limiting
│   ├── logger.ts                 # Sistema de logging
│   └── utils.ts                  # Utilidades generales (cn)
│
├── types/                        # Definiciones de tipos TypeScript
│   ├── auth.ts                   # Tipos de autenticación (UserRole, User, AuthResult, etc.)
│   └── admin.ts                  # Tipos de administración
│
├── tests/                        # Tests (Vitest) - 45+ archivos
│   ├── setup.ts                  # Configuración global de tests
│   ├── lib/                      # Tests de lib/
│   ├── components/               # Tests de componentes
│   └── hooks/                    # Tests de hooks
│
├── docs/                         # Documentación
├── proxy.ts                      # Middleware de protección de rutas
└── package.json
```

## Convenciones de Nomenclatura

### Archivos y Carpetas

| Tipo        | Convención           | Ejemplo                        |
| ----------- | -------------------- | ------------------------------ |
| Páginas     | `page.tsx`           | `app/auth/login/page.tsx`      |
| Layouts     | `layout.tsx`         | `app/(customTheme)/layout.tsx` |
| Componentes | PascalCase           | `LoginForm.tsx`                |
| Hooks       | camelCase con `use-` | `use-auth.tsx`                 |
| Utilidades  | kebab-case           | `rate-limit.ts`                |
| Tests       | `.test.ts(x)`        | `login.test.ts`                |
| Tipos       | PascalCase           | `AuthResponse`                 |

### Carpetas Privadas

Las carpetas que comienzan con `_` son privadas y no generan rutas:

```
app/(customTheme)/
├── _components/      # Componentes locales (no genera ruta)
├── _lib/             # Utilidades locales
└── auth/page.tsx     # Genera ruta /auth
```

## Arquitectura de Roles

El proyecto integra 2 niveles de acceso con control de roles (RBAC):

### Roles

| Rol           | Descripción          | Ruta Base  | Redirect después de login |
| ------------- | -------------------- | ---------- | ------------------------- |
| Admin         | Panel administrativo | `/admin/*` | `/admin`                  |
| Administrator | Alias de Admin       | `/admin/*` | `/admin`                  |
| User          | Portal de usuarios   | `/home`    | `/home`                   |

### Flujo de Navegación

```
Login → Validación de Rol → Redirección al Portal Correspondiente
                            ↓
        ┌──────────────────────┬──────────────────────┐
        ↓                      ↓                      ↓
    /admin/*               /home                  /profile/*
    (ADMIN)                (USER)                 (SHARED)
```

### Protección de Rutas

El middleware `proxy.ts` protege las rutas `/home`, `/profile` y `/admin`:

1. Valida que exista un JWT válido en cookies
2. Si no hay token o está expirado, redirige a `/auth/login`
3. Los layouts de cada route group (`(admin)/layout.tsx`, `(user)/layout.tsx`) verifican el rol

## Patrones de Diseño

### 1. Route Groups

Los grupos entre paréntesis organizan rutas sin afectar la URL:

```
app/
├── (customTheme)/    # Comparten layout con tema
│   ├── auth/         # → /auth
│   ├── (private)/    # Rutas protegidas
│   │   ├── (admin)/     # → /admin
│   │   ├── (user)/      # → /home
│   │   └── (shared)/    # → /profile, /unauthorized
└── (legal)/          # Comparten layout legal
    └── privacy/      # → /privacy
```

### 2. Server Components vs Client Components

```typescript
// Server Component (default) - puede hacer fetch, acceder a DB
export default async function Page() {
  const data = await fetchData(); // ✅ Permitido
  return <div>{data}</div>;
}

// Client Component - interactividad, hooks, eventos
'use client';
export default function Button() {
  const [count, setCount] = useState(0); // ✅ Permitido
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

### 3. Server Actions

Funciones que se ejecutan en el servidor, definidas con `'use server'`:

```typescript
// lib/actions/auth/login.ts
'use server';

export async function login(credentials: LoginCredentials): Promise<AuthResult<User>> {
  // Se ejecuta en el servidor
  const response = await fetch(API_URL + '/auth/login', { ... });
  // ...
}
```

### 4. Barrel Exports

Cada módulo tiene un `index.ts` que exporta todo:

```typescript
// lib/actions/auth/index.ts
export { login } from './login';
export { logout } from './logout';
export { getSession } from './session';
// ...
```

Uso:

```typescript
import { login, logout, getSession } from '@/lib/actions/auth';
```

### 5. Result Pattern

Las funciones retornan un resultado tipado en lugar de lanzar excepciones:

```typescript
type AuthResult<T> = { success: true; data: T } | { success: false; error: AuthError };

// Uso
const result = await login(credentials);
if (result.success) {
  console.log(result.data); // User
} else {
  console.log(result.error.message); // Error message
}
```

## Flujo de Datos

### Autenticación

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Cliente   │────▶│   Server    │────▶│   Backend   │
│  (Browser)  │     │   Action    │     │    (API)    │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │                    │
      │ 1. Submit form    │                    │
      │──────────────────▶│                    │
      │                   │ 2. Fetch API       │
      │                   │───────────────────▶│
      │                   │                    │
      │                   │ 3. JWT Response    │
      │                   │◀───────────────────│
      │                   │                    │
      │                   │ 4. Set cookies     │
      │ 5. Result         │                    │
      │◀──────────────────│                    │
```

### Protección de Rutas

```
Request → Middleware (proxy.ts) → Validar JWT → Ruta/Redirect
```

## Configuración de TypeScript

El proyecto usa configuración estricta:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true
  }
}
```

### Path Aliases

```typescript
import { Button } from '@/components/ui/button'; // → ./components/ui/button
import { login } from '@/lib/actions/auth'; // → ./lib/actions/auth
```

## Dependencias Clave

### UI

- **shadcn/ui** - Componentes base (70+ componentes)
- **Radix UI** - Primitivos accesibles
- **Tailwind CSS** - Estilos
- **lucide-react** - Iconos

### Forms

- **react-hook-form** - Estado de formularios
- **Zod** - Validación de schemas
- **@hookform/resolvers** - Integración Zod + RHF

### Auth

- **Cookies HTTP-only** - Almacenamiento seguro de tokens
- **JWT** - Decodificación client-side (sin verificación de firma)

## Cómo Agregar Nuevas Funcionalidades

### Nueva Página

1. Crear carpeta en `app/`:

   ```
   app/(customTheme)/nueva-pagina/page.tsx
   ```

2. Agregar metadata:

   ```typescript
   export const metadata: Metadata = {
     title: 'Nueva Página',
     description: 'Descripción',
   };
   ```

3. Crear componente:
   ```typescript
   export default function NuevaPagina() {
     return <main>Contenido</main>;
   }
   ```

### Nuevo Server Action

1. Crear archivo en `lib/actions/`:

   ```typescript
   // lib/actions/mi-feature/accion.ts
   'use server';

   export async function miAccion(data: Input): Promise<Result> {
     // Lógica del servidor
   }
   ```

2. Exportar en `index.ts`:
   ```typescript
   export { miAccion } from './accion';
   ```

### Nuevo Componente

1. Crear en `components/`:

   ```typescript
   // components/mi-componente.tsx
   interface Props { ... }

   export function MiComponente({ ... }: Props) {
     return <div>...</div>;
   }
   ```

2. Si necesita estado/eventos, agregar `'use client'`

### Nueva Validación

1. Crear schema en `lib/validations/`:

   ```typescript
   // lib/validations/mi-feature/schema.ts
   import { z } from 'zod';

   export const miSchema = z.object({
     campo: z.string().min(1),
   });

   export type MiFormData = z.infer<typeof miSchema>;
   ```

2. Usar en formulario:
   ```typescript
   const form = useForm<MiFormData>({
     resolver: zodResolver(miSchema),
   });
   ```
