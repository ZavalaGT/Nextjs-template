# Next.js 16 Template

Template para aplicaciones Next.js 16 con autenticación, roles, validación y testing completo.

## Stack Tecnológico

| Categoría  | Tecnología                               |
| ---------- | ---------------------------------------- |
| Framework  | Next.js 16.1 (App Router)                |
| UI         | React 19 + Tailwind CSS 4 + shadcn/ui    |
| Validación | Zod + React Hook Form                    |
| Testing    | Vitest + Testing Library (94% cobertura) |
| Auth       | JWT con cookies HttpOnly                 |
| TypeScript | Strict mode habilitado                   |

## Inicio Rápido

```bash
# Clonar e instalar
git clone <repo-url>
cd next16-template
pnpm install

# Configurar entorno
cp .env.example .env.local

# Iniciar desarrollo
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## Scripts

| Comando              | Descripción            |
| -------------------- | ---------------------- |
| `pnpm dev`           | Servidor de desarrollo |
| `pnpm build`         | Build de producción    |
| `pnpm start`         | Servidor de producción |
| `pnpm test`          | Ejecutar tests         |
| `pnpm test:coverage` | Tests con cobertura    |
| `pnpm lint`          | ESLint                 |
| `pnpm format`        | Prettier + ESLint fix  |

## Estructura del Proyecto

```
├── app/                        # App Router (páginas y API)
│   ├── (customTheme)/          # Rutas con tema personalizado
│   │   ├── auth/               # Login, registro, recuperación de contraseña
│   │   └── (private)/          # Rutas protegidas (requiere auth)
│   │       ├── (admin)/        # Panel administrativo (rol: admin)
│   │       ├── (user)/         # Portal de usuarios (rol: user)
│   │       └── (shared)/       # Rutas compartidas (profile, unauthorized)
│   ├── (legal)/                # Privacidad, términos
│   └── api/auth/               # API Routes (login, logout, refresh, session)
├── components/
│   ├── ui/                     # shadcn/ui (70+ componentes)
│   ├── custom-ui/              # Componentes custom (BrandButton, ResponsiveDialog)
│   ├── form-fields/            # Inputs reutilizables con validación
│   ├── templates/              # Layouts (auth, dashboard, page, private)
│   ├── role-gate.tsx           # RoleGate, AdminOnly, UserOnly
│   └── session-expiry-dialog.tsx
├── hooks/                      # Custom hooks
│   ├── use-auth.tsx            # AuthProvider, useAuth, useRole, useRequireAuth
│   ├── use-theme-custom.tsx    # Tema personalizable por cookie
│   ├── use-session-monitor.ts  # Monitor de expiración de sesión
│   ├── use-activity-tracker.ts # Tracker de actividad del usuario
│   ├── use-roles-permissions.tsx # Permisos por rol
│   └── use-mobile.ts           # Hook responsive
├── lib/
│   ├── actions/auth/           # Server Actions de autenticación
│   ├── actions/admin/          # Server Actions de admin (users, roles)
│   ├── api/                    # Cliente HTTP para backend
│   ├── validations/            # Schemas Zod (auth, roles, fields)
│   ├── core/                   # Utilidades core (errors, dates)
│   ├── logger.ts               # Sistema de logging
│   ├── sanitize.ts             # Sanitización de inputs
│   └── rate-limit.ts           # Rate limiting
├── types/                      # Tipos TypeScript (auth, admin)
├── tests/                      # Tests (Vitest) - 45+ archivos
├── docs/                       # Documentación
└── proxy.ts                    # Middleware de protección de rutas
```

## Características

### Roles y Acceso (RBAC)

- **Admin/Administrator**: Panel de administración, gestión de usuarios y roles
- **User**: Portal de usuario con home y perfil
- Componentes `RoleGate`, `AdminOnly`, `UserOnly` para control granular
- Middleware `proxy.ts` protege rutas por autenticación

### Autenticación

- Login, registro, recuperación y cambio de contraseña
- JWT con refresh token automático
- Cookies HttpOnly seguras
- Monitor de sesión con diálogo de expiración
- Tracker de actividad del usuario

### Seguridad

- Headers de seguridad (CSP, HSTS, etc.)
- Rate limiting en endpoints críticos
- Sanitización de inputs
- Validación Zod en servidor y cliente

### UI / UX

- 70+ componentes shadcn/ui + Radix UI
- Tema personalizable (colores, logo) via cookie
- Sidebar con navegación por rol
- Soporte responsive (mobile/desktop)
- Templates reutilizables (auth, dashboard, page)

### SEO

- Metadata con OpenGraph y Twitter cards
- robots.txt y sitemap.xml dinámicos
- Title templates por sección (`%s | My App`)

### Testing

- 45+ archivos de test con 94% cobertura
- Tests de Server Actions, hooks, componentes y validaciones
- Mocks para Next.js configurados

## Rutas de la Aplicación

```
/                           → Landing page
/auth/login                 → Login
/auth/register              → Registro
/auth/forgot-password       → Recuperar contraseña
/auth/recovery-password     → Restablecer contraseña

/home                       → Home de usuario (protegida, rol: user)
/profile                    → Perfil del usuario (protegida, todos los roles)
/profile/change_password    → Cambiar contraseña
/profile/change-email       → Cambiar email

/admin                      → Panel admin (protegida, rol: admin)
/admin/dashboard            → Dashboard administrativo
/admin/users                → Gestión de usuarios
/admin/roles                → Gestión de roles

/privacy                    → Política de privacidad
/terms                      → Términos de servicio
```

## Docker

```bash
# Producción
docker compose up -d

# Desarrollo con hot reload
docker compose --profile dev up
```

## Variables de Entorno

```env
# Backend API
NEXT_PUBLIC_API_URL=http://localhost:8000
AUTH_API_URL=http://localhost:8000

# URL del sitio (SEO)
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Tema (opcional)
NEXT_PUBLIC_PRIMARY_COLOR=#93407A
NEXT_PUBLIC_SECONDARY_COLOR=#290C10
NEXT_PUBLIC_AUTH_WELCOME_TEXT=Bienvenido
```

Ver `.env.example` para la lista completa.

## Documentación

| Documento                                | Descripción                           |
| ---------------------------------------- | ------------------------------------- |
| [Inicio Rápido](docs/QUICK-START.md)     | Instalación y primeros pasos          |
| [Arquitectura](docs/ARCHITECTURE.md)     | Estructura y patrones del proyecto    |
| [Backend](docs/BACKEND-COMMUNICATION.md) | Server Actions y comunicación con API |
| [Testing](docs/TESTING.md)               | Cómo escribir y estructurar tests     |
| [Docker](docs/DOCKER.md)                 | Deployment con Docker                 |

## Licencia

MIT License
