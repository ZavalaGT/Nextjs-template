'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import { sanitizeEmail, sanitizeName } from '@/lib/sanitize';
import type { AuthResponse, AuthResult, RegisterData, User } from '@/types/auth';

import { createAuthError, getApiUrl, handleApiError } from './constants';
import { getUserFromToken } from './jwt';
import { storeTokens } from './utils';

/**
 * Register a new user
 */
export async function register(data: RegisterData): Promise<AuthResult<User>> {
  // Sanitize inputs
  const sanitizedData = {
    email: sanitizeEmail(data.email),
    password: data.password, // Don't sanitize passwords
    name: data.name ? sanitizeName(data.name) : undefined,
  };

  try {
    const response = await fetchWithLogger(`${getApiUrl()}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitizedData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const authData: AuthResponse = await response.json();
    await storeTokens(authData);

    const user = getUserFromToken(authData.access_token);
    if (!user) {
      return {
        success: false,
        error: createAuthError('TOKEN_INVALID', 'Token inválido'),
      };
    }

    return { success: true, data: user };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}
