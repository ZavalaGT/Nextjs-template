'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import { sanitizeEmail } from '@/lib/sanitize';
import type {
  AuthResponse,
  AuthResult,
  LoginCredentials,
  UserProfile,
} from '@/types/auth';

import { logger } from '../../logger';
import { createAuthError, getApiUrl, handleApiError } from './constants';
import { getUserProfile } from './profile';
import { storeTokens } from './utils';

/**
 * Login with email and password
 */
export async function login(
  credentials: LoginCredentials,
): Promise<AuthResult<UserProfile>> {
  // Sanitize inputs
  const sanitizedCredentials = {
    email: sanitizeEmail(credentials.email),
    password: credentials.password, // Don't sanitize passwords
  };

  try {
    logger.debug(`Attempting login for email: ${sanitizedCredentials.email}`);
    const requestUrl = `${getApiUrl()}/auth/login`;
    const response = await fetchWithLogger(requestUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sanitizedCredentials),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const data: AuthResponse = await response.json();
    await storeTokens(data);

    const profileResult = await getUserProfile();
    if (!profileResult.success) {
      return { success: false, error: profileResult.error };
    }

    logger.info(`Login successful for user: ${profileResult.data.email}`);
    return { success: true, data: profileResult.data };
  } catch (error) {
    logger.error(
      `Network error during login request for email: ${sanitizedCredentials.email}, error: ${error}`,
    );
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}
