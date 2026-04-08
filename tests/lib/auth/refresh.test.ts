import { describe, expect, it } from 'vitest';

import {
  assertFailure,
  assertSuccess,
  mockCookieStore,
  mockFetchError,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

describe('refreshAccessToken', () => {
  setupAuthTests();

  it('should refresh token successfully', async () => {
    const { storeTokens } = await import('@/lib/actions/auth/utils');
    mockCookieStore.get.mockReturnValue({ value: 'old-refresh-token' });

    mockFetchResponse({
      access_token: 'new-access-token',
      refresh_token: 'new-refresh-token',
      expire_time: 3600,
    });

    const { refreshAccessToken } = await import('@/lib/actions/auth/refresh');
    const result = await refreshAccessToken();

    assertSuccess(result);
    expect(result.data).toBe('new-access-token');
    expect(storeTokens).toHaveBeenCalled();
  });

  it('should return error if no refresh token exists', async () => {
    mockCookieStore.get.mockReturnValue(undefined);

    const { refreshAccessToken } = await import('@/lib/actions/auth/refresh');
    const result = await refreshAccessToken();

    assertFailure(result);
    expect(result.error.type).toBe('TOKEN_EXPIRED');
  });

  it('should return error on refresh failure', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'expired-refresh-token' });

    mockFetchResponse({ message: 'Invalid token' }, { status: 401, ok: false });

    const { refreshAccessToken } = await import('@/lib/actions/auth/refresh');
    const result = await refreshAccessToken();

    assertFailure(result);
    expect(result.error.type).toBe('TOKEN_EXPIRED');
  });

  it('should return network error on fetch failure', async () => {
    mockCookieStore.get.mockReturnValue({ value: 'refresh-token' });
    mockFetchError(new Error('Network error'));

    const { refreshAccessToken } = await import('@/lib/actions/auth/refresh');
    const result = await refreshAccessToken();

    assertFailure(result);
    expect(result.error.type).toBe('NETWORK_ERROR');
  });
});
