# Comunicación con Backend

Este documento explica cómo la aplicación se comunica con el backend usando **Server Actions** y el **API Client**, con soporte para autenticación multi-nivel (Admin, User).

## Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Browser)                        │
│  ┌─────────────┐                                                │
│  │  Componente │                                                │
│  │   React     │                                                │
│  └──────┬──────┘                                                │
│         │ Llama Server Action                                   │
└─────────┼───────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVIDOR (Next.js)                          │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐       │
│  │   Server    │────▶│  API Client │────▶│   Backend   │       │
│  │   Action    │     │  (fetch)    │     │   Externo   │       │
│  └─────────────┘     └─────────────┘     └─────────────┘       │
│         │                                                       │
│         │ Maneja cookies, tokens                                │
│         ▼                                                       │
│  ┌─────────────┐                                                │
│  │  Respuesta  │                                                │
│  │  al cliente │                                                │
│  └─────────────┘                                                │
└─────────────────────────────────────────────────────────────────┘
```

## ¿Qué son los Server Actions?

Los **Server Actions** son funciones que se ejecutan **exclusivamente en el servidor**, pero pueden ser llamadas desde componentes cliente como si fueran funciones normales.

```typescript
// lib/auth/login.ts
'use server'; // ← Esta directiva indica que es un Server Action

export async function login(credentials: LoginCredentials): Promise<AuthResult<User>> {
  // Este código SOLO se ejecuta en el servidor
  // Puede acceder a cookies, variables de entorno secretas, etc.

  const response = await fetch(process.env.AUTH_API_URL + '/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  // ...
}
```

### Ventajas de Server Actions

1. **Seguridad**: Las credenciales y tokens nunca se exponen al cliente
2. **Acceso a secrets**: Pueden usar variables de entorno no públicas
3. **Cookies HTTP-only**: Pueden leer/escribir cookies seguras
4. **Sin CORS**: El servidor hace las peticiones al backend

## API Client (lib/api/client.ts)

El cliente HTTP centraliza todas las peticiones al backend:

```typescript
import { apiClient } from '@/lib/api';

// GET
const users = await apiClient.get<User[]>('/users');

// POST
const newUser = await apiClient.post<User>('/users', { name: 'Juan' });

// PUT
const updated = await apiClient.put<User>('/users/1', { name: 'Pedro' });

// DELETE
await apiClient.delete('/users/1');

// Con token de autenticación
const data = await apiClient.get<Data>('/protected', {}, accessToken);
```

### Configuración del API Client

```typescript
// lib/api/client.ts
const DEFAULT_TIMEOUT = 30000; // 30 segundos

async function request<T>(
  endpoint: string,
  config: RequestConfig = {},
  token?: string,
): Promise<T> {
  const url = `${process.env.AUTH_API_URL}${endpoint}`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const response = await fetch(url, {
    ...config,
    headers,
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT),
  });

  if (!response.ok) {
    throw await createApiErrorFromResponse(response);
  }

  return response.json();
}
```

## Flujo Completo: Login

### 1. Componente Cliente (UI)

```typescript
// app/(customTheme)/auth/login/_components/LoginForm.tsx
'use client';

import { login } from '@/lib/auth';

export function LoginForm() {
  async function handleSubmit(data: LoginFormData) {
    // Llama al Server Action
    const result = await login(data);

    if (result.success) {
      router.push('/home');
    } else {
      toast.error(result.error.message);
    }
  }

  return <form onSubmit={...}>...</form>;
}
```

### 2. Server Action

```typescript
// lib/auth/login.ts
'use server';

import { cookies } from 'next/headers';
import { apiClient } from '@/lib/api';

export async function login(credentials: LoginCredentials): Promise<AuthResult<User>> {
  try {
    // 1. Sanitizar input
    const email = sanitizeEmail(credentials.email);

    // 2. Llamar al backend externo
    const response = await apiClient.post<AuthResponse>('/auth/login', {
      email,
      password: credentials.password,
    });

    // 3. Guardar tokens en cookies HTTP-only
    const cookieStore = await cookies();
    cookieStore.set('access-token', response.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 hora
    });

    // 4. Decodificar JWT para obtener datos del usuario
    const user = getUserFromToken(response.access_token);

    return { success: true, data: user };
  } catch (error) {
    return {
      success: false,
      error: mapAuthError(error),
    };
  }
}
```

### 3. Backend Externo (API)

El backend recibe la petición y responde:

```json
// POST /auth/login
// Request
{
  "email": "user@example.com",
  "password": "secret123"
}

// Response 200 OK
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2g...",
  "expire_time": 1699999999
}
```

## Crear un Nuevo Server Action

### Ejemplo: Obtener Perfil de Usuario

```typescript
// lib/profile/get-profile.ts
'use server';

import { cookies } from 'next/headers';
import { apiClient } from '@/lib/api';
import type { Profile } from '@/types/profile';

type ProfileResult =
  | { success: true; data: Profile }
  | { success: false; error: { message: string } };

export async function getProfile(): Promise<ProfileResult> {
  try {
    // 1. Obtener token de las cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('access-token')?.value;

    if (!token) {
      return {
        success: false,
        error: { message: 'No autenticado' },
      };
    }

    // 2. Llamar al backend con el token
    const profile = await apiClient.get<Profile>('/profile', {}, token);

    return { success: true, data: profile };
  } catch (error) {
    return {
      success: false,
      error: { message: 'Error al obtener perfil' },
    };
  }
}
```

### Uso en Componente

```typescript
// app/profile/page.tsx
import { getProfile } from '@/lib/profile/get-profile';

export default async function ProfilePage() {
  const result = await getProfile();

  if (!result.success) {
    return <div>Error: {result.error.message}</div>;
  }

  return (
    <div>
      <h1>{result.data.name}</h1>
      <p>{result.data.email}</p>
    </div>
  );
}
```

## Crear una Mutación (POST/PUT/DELETE)

### Ejemplo: Actualizar Perfil

```typescript
// lib/profile/update-profile.ts
'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { apiClient } from '@/lib/api';

interface UpdateProfileData {
  name: string;
  phone?: string;
}

export async function updateProfile(data: UpdateProfileData) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('access-token')?.value;

    if (!token) {
      return { success: false, error: { message: 'No autenticado' } };
    }

    // Llamar al backend
    const updated = await apiClient.put('/profile', data, {}, token);

    // Revalidar la página para mostrar datos actualizados
    revalidatePath('/profile');

    return { success: true, data: updated };
  } catch (error) {
    return { success: false, error: { message: 'Error al actualizar' } };
  }
}
```

### Uso en Formulario

```typescript
'use client';

import { updateProfile } from '@/lib/profile/update-profile';

export function ProfileForm() {
  async function handleSubmit(formData: FormData) {
    const result = await updateProfile({
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
    });

    if (result.success) {
      toast.success('Perfil actualizado');
    } else {
      toast.error(result.error.message);
    }
  }

  return (
    <form action={handleSubmit}>
      <input name="name" />
      <input name="phone" />
      <button type="submit">Guardar</button>
    </form>
  );
}
```

## Manejo de Errores

### Tipos de Error

```typescript
// lib/api/errors.ts
export type ApiErrorType =
  | 'NETWORK_ERROR' // Sin conexión
  | 'TIMEOUT_ERROR' // Timeout
  | 'AUTH_ERROR' // 401/403
  | 'VALIDATION_ERROR' // 400
  | 'NOT_FOUND_ERROR' // 404
  | 'SERVER_ERROR'; // 500+
```

### Manejo en Server Action

```typescript
'use server';

import { ApiError, isApiError } from '@/lib/api';

export async function miAction(data: Input) {
  try {
    const result = await apiClient.post('/endpoint', data);
    return { success: true, data: result };
  } catch (error) {
    if (isApiError(error)) {
      // Error conocido de la API
      if (error.isAuthError()) {
        return { success: false, error: { message: 'Sesión expirada' } };
      }
      if (error.type === 'VALIDATION_ERROR') {
        return {
          success: false,
          error: { message: error.message, fields: error.getFieldErrors() },
        };
      }
    }

    // Error desconocido
    console.error('Error inesperado:', error);
    return { success: false, error: { message: 'Error del servidor' } };
  }
}
```

## Refresh de Token

El portal maneja automáticamente el refresh de tokens:

```typescript
// lib/auth/session.ts
'use server';

export async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('access-token')?.value;

  if (!token) return null;

  // Verificar si el token está por expirar
  if (shouldRefreshToken(token)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return (await cookies()).get('access-token')?.value ?? null;
    }
    return null;
  }

  return token;
}
```

## API Routes vs Server Actions

| Característica | Server Actions                 | API Routes                   |
| -------------- | ------------------------------ | ---------------------------- |
| Uso principal  | Mutaciones desde UI            | Endpoints públicos, webhooks |
| Acceso         | Solo desde componentes Next.js | Cualquier cliente HTTP       |
| Autenticación  | Cookies automáticas            | Manual (headers)             |
| Rate limiting  | En el action                   | En el route                  |

### Cuándo usar API Routes

```typescript
// app/api/webhook/route.ts
// Para recibir webhooks de servicios externos

export async function POST(request: Request) {
  const body = await request.json();
  // Procesar webhook...
  return Response.json({ received: true });
}
```

### Cuándo usar Server Actions

```typescript
// lib/orders/create-order.ts
// Para acciones desde la UI

'use server';

export async function createOrder(items: CartItem[]) {
  // Crear orden con autenticación automática...
}
```

## Variables de Entorno

```env
# Públicas (disponibles en cliente)
NEXT_PUBLIC_API_URL=https://api.example.com

# Privadas (solo servidor - Server Actions y API Routes)
AUTH_API_URL=https://api.example.com
API_SECRET_KEY=secret123
```

Uso en Server Action:

```typescript
'use server';

// ✅ Puede acceder a variables privadas
const apiUrl = process.env.AUTH_API_URL;
const secretKey = process.env.API_SECRET_KEY;
```

Uso en componente cliente:

```typescript
'use client';

// ✅ Solo variables públicas
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

// ❌ No disponible (undefined)
const secretKey = process.env.API_SECRET_KEY;
```
