'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import type { AuthResponse, AuthResult } from '@/types/auth';

import { createAuthError, getApiUrl, REFRESH_TOKEN_KEY } from './constants';
import { getCookieWithFallback, storeTokens } from './utils';

/**
 * Refresh the access token using the refresh token
 */
export async function refreshAccessToken(): Promise<AuthResult<string>> {
  try {
    const refreshToken = await getCookieWithFallback(REFRESH_TOKEN_KEY);

    if (!refreshToken) {
      return {
        success: false,
        error: createAuthError('TOKEN_EXPIRED', 'Sesión expirada'),
      };
    }

    const response = await fetchWithLogger(`${getApiUrl()}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: createAuthError('TOKEN_EXPIRED', 'Sesión expirada'),
      };
    }

    const data: AuthResponse = await response.json();
    await storeTokens(data, refreshToken);

    return { success: true, data: data.access_token };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}
