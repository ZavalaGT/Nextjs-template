import { describe, expect, it, type Mock } from 'vitest';

import {
  assertFailure,
  assertSuccess,
  mockCookieStore,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

describe('session', () => {
  setupAuthTests();

  describe('getSession', () => {
    it('should return user from valid token', async () => {
      const { getUserFromToken, isTokenExpired } = await import('@/lib/actions/auth/jwt');
      (isTokenExpired as Mock).mockReturnValue(false);
      (getUserFromToken as Mock).mockReturnValue({
        id: 'user-123',
        email: 'test@example.com',
      });
      mockCookieStore.get.mockReturnValue({ value: 'valid-access-token' });

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertSuccess(result);
      expect(result.data.id).toBe('user-123');
    });

    it('should return error if no access token', async () => {
      mockCookieStore.get.mockReturnValue(undefined);

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertFailure(result);
      expect(result.error.type).toBe('UNAUTHORIZED');
    });

    it('should refresh token if expired and return user', async () => {
      const { getUserFromToken, isTokenExpired } = await import('@/lib/actions/auth/jwt');
      (isTokenExpired as Mock).mockReturnValue(true);
      (getUserFromToken as Mock).mockReturnValue({
        id: 'user-123',
        email: 'test@example.com',
      });

      mockCookieStore.get
        .mockReturnValueOnce({ value: 'expired-access-token' })
        .mockReturnValueOnce({ value: 'refresh-token' });

      mockFetchResponse({
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        expire_time: 3600,
      });

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      expect(result.success).toBe(true);
    });

    it('should return error if token invalid', async () => {
      const { getUserFromToken, isTokenExpired } = await import('@/lib/actions/auth/jwt');
      (isTokenExpired as Mock).mockReturnValue(false);
      (getUserFromToken as Mock).mockReturnValue(null);
      mockCookieStore.get.mockReturnValue({ value: 'invalid-token' });

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertFailure(result);
      expect(result.error.type).toBe('TOKEN_INVALID');
    });
  });

  describe('getAccessToken', () => {
    it('should return valid access token', async () => {
      const { shouldRefreshToken } = await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(false);
      mockCookieStore.get.mockReturnValue({ value: 'valid-access-token' });

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertSuccess(result);
      expect(result.data).toBe('valid-access-token');
    });

    it('should return error if no access token', async () => {
      mockCookieStore.get.mockReturnValue(undefined);

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertFailure(result);
      expect(result.error.type).toBe('UNAUTHORIZED');
    });

    it('should refresh token if needed', async () => {
      const { shouldRefreshToken, isTokenExpired } =
        await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(true);
      (isTokenExpired as Mock).mockReturnValue(false);

      mockCookieStore.get
        .mockReturnValueOnce({ value: 'old-access-token' })
        .mockReturnValueOnce({ value: 'refresh-token' });

      mockFetchResponse({
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        expire_time: 3600,
      });

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertSuccess(result);
      expect(result.data).toBe('new-access-token');
    });

    it('should return current token if refresh fails but token not expired', async () => {
      const { shouldRefreshToken, isTokenExpired } =
        await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(true);
      (isTokenExpired as Mock).mockReturnValue(false);

      mockCookieStore.get
        .mockReturnValueOnce({ value: 'old-access-token' })
        .mockReturnValueOnce(undefined);

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertSuccess(result);
      expect(result.data).toBe('old-access-token');
    });

    it('should return refresh error if refresh fails and token is expired', async () => {
      const { shouldRefreshToken, isTokenExpired } =
        await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(true);
      (isTokenExpired as Mock).mockReturnValue(true);

      mockCookieStore.get
        .mockReturnValueOnce({ value: 'expired-access-token' })
        .mockReturnValueOnce(undefined); // no refresh token

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertFailure(result);
    });

    it('should return network error when exception is thrown', async () => {
      mockCookieStore.get.mockImplementation(() => {
        throw new Error('Cookie error');
      });

      const { getAccessToken } = await import('@/lib/actions/auth/session');
      const result = await getAccessToken();

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });

  describe('getTokenExpiry', () => {
    it('should return expiration time in milliseconds', async () => {
      const { decodeJWT } = await import('@/lib/actions/auth/jwt');
      const expSeconds = Math.floor(Date.now() / 1000) + 3600;
      (decodeJWT as Mock).mockReturnValue({
        sub: 'user-123',
        type: 'user',
        scopes: [],
        iss: 'my-app',
        iat: Math.floor(Date.now() / 1000),
        exp: expSeconds,
        token_type: 'access',
        company_id: 'company-1',
      });
      mockCookieStore.get.mockReturnValue({ value: 'valid-token' });

      const { getTokenExpiry } = await import('@/lib/actions/auth/session');
      const result = await getTokenExpiry();

      assertSuccess(result);
      expect(result.data).toBe(expSeconds * 1000);
    });

    it('should return error when no access token', async () => {
      mockCookieStore.get.mockReturnValue(undefined);

      const { getTokenExpiry } = await import('@/lib/actions/auth/session');
      const result = await getTokenExpiry();

      assertFailure(result);
      expect(result.error.type).toBe('UNAUTHORIZED');
    });

    it('should return error when token cannot be decoded', async () => {
      const { decodeJWT } = await import('@/lib/actions/auth/jwt');
      (decodeJWT as Mock).mockReturnValue(null);
      mockCookieStore.get.mockReturnValue({ value: 'invalid-token' });

      const { getTokenExpiry } = await import('@/lib/actions/auth/session');
      const result = await getTokenExpiry();

      assertFailure(result);
      expect(result.error.type).toBe('TOKEN_INVALID');
    });

    it('should return network error when exception is thrown', async () => {
      mockCookieStore.get.mockImplementation(() => {
        throw new Error('Cookie error');
      });

      const { getTokenExpiry } = await import('@/lib/actions/auth/session');
      const result = await getTokenExpiry();

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });

  describe('getSession - edge cases', () => {
    it('should return error when refresh succeeds but user extraction fails', async () => {
      const { getUserFromToken, isTokenExpired } = await import('@/lib/actions/auth/jwt');
      (isTokenExpired as Mock).mockReturnValue(true);
      (getUserFromToken as Mock).mockReturnValue(null);

      mockCookieStore.get
        .mockReturnValueOnce({ value: 'expired-access-token' })
        .mockReturnValueOnce({ value: 'refresh-token' });

      mockFetchResponse({
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        token_type: 'Bearer',
        expires_in: 3600,
      });

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertFailure(result);
      expect(result.error.type).toBe('TOKEN_INVALID');
    });

    it('should return network error when exception is thrown', async () => {
      mockCookieStore.get.mockImplementation(() => {
        throw new Error('Cookie error');
      });

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });

    it('should return refresh error when token is expired and refresh fails', async () => {
      const { isTokenExpired } = await import('@/lib/actions/auth/jwt');
      (isTokenExpired as Mock).mockReturnValue(true);

      // Access token exists but is expired, no refresh token available
      mockCookieStore.get
        .mockReturnValueOnce({ value: 'expired-access-token' })
        .mockReturnValueOnce(undefined); // no refresh token

      const { getSession } = await import('@/lib/actions/auth/session');
      const result = await getSession();

      assertFailure(result);
      // The refresh will fail and propagate the error
      expect(result.error).toBeDefined();
    });
  });
});
