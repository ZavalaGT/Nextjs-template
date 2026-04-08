'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import type { AuthResult, UserProfile } from '@/types/auth';

import { logger } from '../../logger';
import { createAuthError, getApiUrl, handleApiError } from './constants';
import { getAccessToken } from './session';

/**
 * Fetch the authenticated user's profile from the API
 */
export async function getUserProfile(): Promise<AuthResult<UserProfile>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return { success: false, error: tokenResult.error };
    }

    const requestUrl = `${getApiUrl()}/auth/me`;

    const response = await fetchWithLogger(requestUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const body: { success: boolean; data: UserProfile } = await response.json();

    if (!body.success || !body.data) {
      return {
        success: false,
        error: createAuthError('SERVER_ERROR', 'Respuesta inválida del servidor'),
      };
    }

    logger.debug(
      `User profile fetched for: ${body.data.email}, user_type: ${body.data.user_type}`,
    );
    return { success: true, data: body.data };
  } catch (error) {
    logger.error(`Error fetching user profile: ${error}`);
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error al obtener perfil de usuario'),
    };
  }
}
