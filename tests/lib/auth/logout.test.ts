import { describe, expect, it } from 'vitest';

import {
  mockCookieStore,
  mockFetch,
  mockFetchError,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

describe('logout', () => {
  setupAuthTests();

  it('should logout successfully and clear tokens', async () => {
    const { clearTokens } = await import('@/lib/actions/auth/utils');
    mockCookieStore.get.mockReturnValue({ value: 'refresh-token' });
    mockFetchResponse({});

    const { logout } = await import('@/lib/actions/auth/logout');
    const result = await logout();

    expect(result.success).toBe(true);
    expect(clearTokens).toHaveBeenCalled();
  });

  it('should still succeed even if API call fails', async () => {
    const { clearTokens } = await import('@/lib/actions/auth/utils');
    mockCookieStore.get.mockReturnValue({ value: 'refresh-token' });
    mockFetchError(new Error('API error'));

    const { logout } = await import('@/lib/actions/auth/logout');
    const result = await logout();

    expect(result.success).toBe(true);
    expect(clearTokens).toHaveBeenCalled();
  });

  it('should skip API call if no refresh token', async () => {
    const { clearTokens } = await import('@/lib/actions/auth/utils');
    mockCookieStore.get.mockReturnValue(undefined);

    const { logout } = await import('@/lib/actions/auth/logout');
    const result = await logout();

    expect(result.success).toBe(true);
    expect(clearTokens).toHaveBeenCalled();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('should clear tokens even when cookies() throws', async () => {
    const { clearTokens } = await import('@/lib/actions/auth/utils');
    // Make the cookie store throw when getting the refresh token
    mockCookieStore.get.mockImplementation(() => {
      throw new Error('Cookie access error');
    });

    const { logout } = await import('@/lib/actions/auth/logout');
    const result = await logout();

    expect(result.success).toBe(true);
    expect(clearTokens).toHaveBeenCalled();
  });
});
