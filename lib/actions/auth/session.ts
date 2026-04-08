'use server';

import type { AuthResult, User } from '@/types/auth';

import { ACCESS_TOKEN_KEY, createAuthError } from './constants';
import { decodeJWT, getUserFromToken, isTokenExpired, shouldRefreshToken } from './jwt';
import { refreshAccessToken } from './refresh';
import { getCookieWithFallback } from './utils';

/**
 * Get the current session/user
 */
export async function getSession(): Promise<AuthResult<User>> {
  try {
    const accessToken = await getCookieWithFallback(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      return {
        success: false,
        error: createAuthError('UNAUTHORIZED', 'No autenticado'),
      };
    }

    // Check if token is expired
    if (isTokenExpired(accessToken)) {
      // Try to refresh
      const refreshResult = await refreshAccessToken();
      if (!refreshResult.success) {
        return {
          success: false,
          error: refreshResult.error,
        };
      }

      const user = getUserFromToken(refreshResult.data);
      if (!user) {
        return {
          success: false,
          error: createAuthError('TOKEN_INVALID', 'Token inválido'),
        };
      }

      return { success: true, data: user };
    }

    const user = getUserFromToken(accessToken);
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
      error: createAuthError('NETWORK_ERROR', 'Error al obtener sesión'),
    };
  }
}

/**
 * Get valid access token (with auto-refresh if needed)
 */
export async function getAccessToken(): Promise<AuthResult<string>> {
  try {
    const accessToken = await getCookieWithFallback(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      return {
        success: false,
        error: createAuthError('UNAUTHORIZED', 'No autenticado'),
      };
    }

    // Check if token needs refresh
    if (shouldRefreshToken(accessToken)) {
      const refreshResult = await refreshAccessToken();
      if (refreshResult.success) {
        return { success: true, data: refreshResult.data };
      }
      // If refresh failed but token not expired yet, use current
      if (!isTokenExpired(accessToken)) {
        return { success: true, data: accessToken };
      }
      return refreshResult;
    }

    return { success: true, data: accessToken };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener token'),
    };
  }
}

/**
 * Get the expiration timestamp (in ms) of the current access token
 */
export async function getTokenExpiry(): Promise<AuthResult<number>> {
  try {
    const accessToken = await getCookieWithFallback(ACCESS_TOKEN_KEY);

    if (!accessToken) {
      return {
        success: false,
        error: createAuthError('UNAUTHORIZED', 'No autenticado'),
      };
    }

    const payload = decodeJWT(accessToken);
    if (!payload) {
      return {
        success: false,
        error: createAuthError('TOKEN_INVALID', 'Token inválido'),
      };
    }

    return { success: true, data: payload.exp * 1000 };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener expiración del token'),
    };
  }
}
