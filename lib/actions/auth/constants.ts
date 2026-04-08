import type { AuthError } from '@/types/auth';

/** Cookie configuration */
export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export const ACCESS_TOKEN_KEY = 'access-token';
export const REFRESH_TOKEN_KEY = 'refresh-token';

/** Get the API URL from environment */
export function getApiUrl(): string {
  const url = process.env.AUTH_API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error('API URL not configured');
  }
  return url;
}

/** Create auth error */
export function createAuthError(
  type: AuthError['type'],
  message: string,
  statusCode?: number,
): AuthError {
  return { type, message, statusCode };
}

/** Default redirect path per user type after login */
const USER_TYPE_ROUTES: Record<string, string> = {
  admin: '/admin',
  administrator: '/admin',
  user: '/home',
};

/** Get the redirect path for a given user type */
export function getRedirectByUserType(userType: string): string {
  return USER_TYPE_ROUTES[userType] || '/profile';
}

/** Handle API errors */
export function handleApiError(status: number, message?: string): AuthError {
  switch (status) {
    case 400:
      return createAuthError('VALIDATION_ERROR', message || 'Datos inválidos', status);
    case 401:
      return createAuthError(
        'INVALID_CREDENTIALS',
        message || 'Credenciales inválidas',
        status,
      );
    case 403:
      return createAuthError('FORBIDDEN', message || 'Acceso denegado', status);
    case 500:
      return createAuthError('SERVER_ERROR', message || 'Error del servidor', status);
    default:
      return createAuthError('NETWORK_ERROR', message || 'Error de conexión', status);
  }
}
