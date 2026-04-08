'use server';

import { cookies } from 'next/headers';

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import type { AuthResult } from '@/types/auth';

import { getApiUrl, REFRESH_TOKEN_KEY } from './constants';
import { clearTokens } from './utils';

/**
 * Logout - clear tokens and session
 */
export async function logout(): Promise<AuthResult<void>> {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_KEY)?.value;

    // Optionally notify backend about logout
    if (refreshToken) {
      await fetchWithLogger(`${getApiUrl()}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${refreshToken}`,
        },
      }).catch(() => {
        // Ignore errors - logout should always succeed client-side
      });
    }

    await clearTokens();
    return { success: true, data: undefined };
  } catch {
    // Always clear tokens even if API call fails
    await clearTokens();
    return { success: true, data: undefined };
  }
}
