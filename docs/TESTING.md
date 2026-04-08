# Testing

El proyecto usa **Vitest** como test runner con **Testing Library** para componentes React.

## Ejecutar Tests

```bash
# Ejecutar todos los tests
pnpm test

# Ejecutar con watch mode
pnpm test:watch

# Ejecutar con cobertura
pnpm test:coverage

# Ejecutar un archivo específico
pnpm test tests/lib/auth/login.test.ts
```

## Estructura de Tests

```
tests/
├── setup.ts              # Configuración global y mocks
├── lib/                  # Tests de lib/ (misma estructura)
│   ├── auth/
│   │   ├── login.test.ts
│   │   ├── logout.test.ts
│   │   └── session.test.ts
│   ├── api/
│   │   ├── client.test.ts
│   │   └── errors.test.ts
│   └── validations/
│       └── auth.test.ts
├── components/           # Tests de componentes
│   ├── form-fields.test.tsx
│   └── error-boundary.test.tsx
└── hooks/                # Tests de hooks
    └── use-auth.test.tsx
```

## Configuración (vitest.config.mts)

```typescript
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
```

## Setup Global (tests/setup.ts)

El archivo `setup.ts` configura mocks globales:

```typescript
// Mocks de Next.js
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/headers', () => ({
  cookies: () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Helper para mockear fetch
export function mockFetchResponse<T>(data: T, status = 200) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}
```

## Escribir Tests

### Test de Función

```typescript
// tests/lib/mi-feature/mi-funcion.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { miFuncion } from '@/lib/mi-feature/mi-funcion';

describe('miFuncion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return expected result', () => {
    const result = miFuncion('input');
    expect(result).toBe('expected');
  });

  it('should handle errors', () => {
    expect(() => miFuncion('')).toThrow('Error message');
  });
});
```

### Test de Server Action con Fetch

```typescript
// tests/lib/auth/login.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { login } from '@/lib/auth/login';
import { mockFetchResponse } from '../../setup';

describe('login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should login successfully', async () => {
    mockFetchResponse({
      access_token: 'token123',
      refresh_token: 'refresh123',
      expire_time: Date.now() + 3600000,
    });

    const result = await login({
      email: 'test@example.com',
      password: 'Password123!',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('test@example.com');
    }
  });

  it('should handle invalid credentials', async () => {
    mockFetchResponse({ message: 'Invalid credentials' }, 401);

    const result = await login({
      email: 'test@example.com',
      password: 'wrong',
    });

    expect(result.success).toBe(false);
  });
});
```

### Test de Componente

```typescript
// tests/components/mi-componente.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MiComponente } from '@/components/mi-componente';

describe('MiComponente', () => {
  it('should render correctly', () => {
    render(<MiComponente title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('should handle click', async () => {
    const onClick = vi.fn();
    render(<MiComponente onClick={onClick} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
```

### Test de Hook

```typescript
// tests/hooks/mi-hook.test.ts
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMiHook } from '@/hooks/use-mi-hook';

describe('useMiHook', () => {
  it('should return initial state', () => {
    const { result } = renderHook(() => useMiHook());
    expect(result.current.value).toBe(0);
  });

  it('should update state', () => {
    const { result } = renderHook(() => useMiHook());

    act(() => {
      result.current.increment();
    });

    expect(result.current.value).toBe(1);
  });
});
```

### Test de Validación Zod

```typescript
// tests/lib/validations/mi-schema.test.ts
import { describe, it, expect } from 'vitest';
import { miSchema } from '@/lib/validations/mi-feature/schema';

describe('miSchema', () => {
  it('should validate correct data', () => {
    const result = miSchema.safeParse({
      campo: 'valor válido',
    });

    expect(result.success).toBe(true);
  });

  it('should reject invalid data', () => {
    const result = miSchema.safeParse({
      campo: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Campo requerido');
    }
  });
});
```

## Patrones de Testing

### 1. Arrange-Act-Assert (AAA)

```typescript
it('should do something', () => {
  // Arrange - preparar datos
  const input = 'test';

  // Act - ejecutar
  const result = myFunction(input);

  // Assert - verificar
  expect(result).toBe('expected');
});
```

### 2. Mock de Módulos

```typescript
// Mock completo de un módulo
vi.mock('@/lib/auth', () => ({
  login: vi.fn(),
  logout: vi.fn(),
}));

// Uso en test
import { login } from '@/lib/auth';

it('should call login', async () => {
  vi.mocked(login).mockResolvedValue({ success: true, data: mockUser });
  // ...
});
```

### 3. Test de Componentes con Context

```typescript
import { AuthProvider } from '@/hooks/use-auth';

const wrapper = ({ children }) => (
  <AuthProvider>{children}</AuthProvider>
);

it('should work with auth context', () => {
  render(<MiComponente />, { wrapper });
  // ...
});
```

## Cobertura de Código

El proyecto requiere **80% de cobertura** mínima.

```bash
# Ver reporte de cobertura
pnpm test:coverage

# El reporte HTML se genera en coverage/
```

### Archivos Excluidos de Cobertura

- `components/ui/` - Componentes de shadcn/ui
- `*.d.ts` - Archivos de tipos
- `*.config.*` - Archivos de configuración

## Tips

1. **Nombrar tests descriptivamente**

   ```typescript
   // ❌ Malo
   it('works', () => {});

   // ✅ Bueno
   it('should return user data when credentials are valid', () => {});
   ```

2. **Un assert por test** (cuando sea posible)

3. **Mockear dependencias externas** (fetch, cookies, etc.)

4. **Limpiar mocks entre tests**

   ```typescript
   beforeEach(() => {
     vi.clearAllMocks();
   });
   ```

5. **Usar `data-testid` para seleccionar elementos**

   ```typescript
   <button data-testid="submit-btn">Submit</button>

   // En test
   screen.getByTestId('submit-btn');
   ```
