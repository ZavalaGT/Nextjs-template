'use server';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import { sanitizeAlphanumeric, sanitizeEmail, sanitizeNumeric } from '@/lib/sanitize';
import type {
  AuthResult,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/auth';

import { createAuthError, getApiUrl, handleApiError } from './constants';
import { getAccessToken } from './session';

/**
 * Request password reset
 */
export async function forgotPassword(
  data: ForgotPasswordRequest,
): Promise<AuthResult<void>> {
  // Sanitize inputs
  const sanitizedData = {
    email: sanitizeEmail(data.email),
  };

  try {
    const response = await fetchWithLogger(`${getApiUrl()}/auth/forgot-password`, {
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

    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}

/**
 * Reset password with token
 */
export async function resetPassword(
  data: ResetPasswordRequest,
): Promise<AuthResult<void>> {
  // Sanitize inputs (don't sanitize password)
  const sanitizedData = {
    token: sanitizeAlphanumeric(data.token),
    password: data.password,
  };

  try {
    const response = await fetchWithLogger(`${getApiUrl()}/auth/reset-password`, {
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

    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}

/**
 * Verify secure code (OTP) sent via email/SMS
 */
export async function verifySecureCode(code: string): Promise<AuthResult<string>> {
  // Sanitize OTP code (numeric only)
  const sanitizedCode = sanitizeNumeric(code);

  try {
    const response = await fetchWithLogger(`${getApiUrl()}/auth/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: sanitizedCode }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    const data = await response.json();
    return { success: true, data: data.token };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}

/**
 * Change password for authenticated user
 */
export async function changePassword(
  data: ChangePasswordRequest,
): Promise<AuthResult<void>> {
  try {
    const tokenResult = await getAccessToken();
    if (!tokenResult.success) {
      return tokenResult;
    }

    const response = await fetchWithLogger(`${getApiUrl()}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenResult.data}`,
      },
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: handleApiError(response.status, errorData.message),
      };
    }

    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: createAuthError('NETWORK_ERROR', 'Error de conexión'),
    };
  }
}
