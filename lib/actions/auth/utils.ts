'use server';

import { cookies } from 'next/headers';

import type { AuthResponse } from '@/types/auth';

import { ACCESS_TOKEN_KEY, COOKIE_OPTIONS, REFRESH_TOKEN_KEY } from './constants';

/**
 * Get a cookie value.
 */
export async function getCookieWithFallback(name: string): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(name)?.value;
}

/** Store tokens in HttpOnly cookies */
export async function storeTokens(
  response: AuthResponse,
  existingRefreshToken?: string,
): Promise<void> {
  const cookieStore = await cookies();

  // expires_in is in seconds
  const accessMaxAge = response.expires_in;
  // Refresh token typically lives longer (30 days)
  const refreshMaxAge = 30 * 24 * 60 * 60;

  cookieStore.set(ACCESS_TOKEN_KEY, response.access_token, {
    ...COOKIE_OPTIONS,
    maxAge: accessMaxAge,
  });

  const refreshToken = response.refresh_token || existingRefreshToken;
  if (refreshToken) {
    // Delete first to force the browser to treat it as a new cookie
    cookieStore.delete(REFRESH_TOKEN_KEY);
    cookieStore.set(REFRESH_TOKEN_KEY, refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: refreshMaxAge,
    });
  }
}

/** Clear auth tokens from cookies */
export async function clearTokens(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_KEY);
  cookieStore.delete(REFRESH_TOKEN_KEY);
}
