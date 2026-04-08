import { describe, expect, it, type Mock } from 'vitest';

import {
  assertFailure,
  assertSuccess,
  mockCookieStore,
  mockFetch,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

describe('password actions', () => {
  setupAuthTests();

  describe('forgotPassword', () => {
    it('should send forgot password request successfully', async () => {
      mockFetchResponse({});

      const { forgotPassword } = await import('@/lib/actions/auth/password');
      const result = await forgotPassword({ email: 'test@example.com' });

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://api.test.com/auth/forgot-password',
        expect.objectContaining({
          method: 'POST',
        }),
      );
    });

    it('should sanitize email', async () => {
      mockFetchResponse({});

      const { forgotPassword } = await import('@/lib/actions/auth/password');
      await forgotPassword({ email: '  TEST@EXAMPLE.COM  ' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({ email: 'test@example.com' }),
        }),
      );
    });

    it('should return error on failure', async () => {
      mockFetchResponse({ message: 'User not found' }, { status: 400, ok: false });

      const { forgotPassword } = await import('@/lib/actions/auth/password');
      const result = await forgotPassword({ email: 'test@example.com' });

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const { forgotPassword } = await import('@/lib/actions/auth/password');
      const result = await forgotPassword({ email: 'test@example.com' });

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      mockFetchResponse({});

      const { resetPassword } = await import('@/lib/actions/auth/password');
      const result = await resetPassword({
        token: 'reset-token-123',
        password: 'newpassword123',
        confirmPassword: 'newpassword123',
      });

      expect(result.success).toBe(true);
    });

    it('should sanitize token but not password', async () => {
      mockFetchResponse({});

      const { resetPassword } = await import('@/lib/actions/auth/password');
      await resetPassword({
        token: 'token-with-special-chars!@#',
        password: 'pass!@#$%word',
        confirmPassword: 'pass!@#$%word',
      });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({
            token: 'tokenwithspecialchars',
            password: 'pass!@#$%word',
          }),
        }),
      );
    });

    it('should return error on failure', async () => {
      mockFetchResponse({ message: 'Invalid token' }, { status: 400, ok: false });

      const { resetPassword } = await import('@/lib/actions/auth/password');
      const result = await resetPassword({
        token: 'invalid-token',
        password: 'newpassword',
        confirmPassword: 'newpassword',
      });

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const { resetPassword } = await import('@/lib/actions/auth/password');
      const result = await resetPassword({
        token: 'token123',
        password: 'newpass',
        confirmPassword: 'newpass',
      });

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });

  describe('verifySecureCode', () => {
    it('should verify code successfully and return token', async () => {
      mockFetchResponse({ token: 'reset-token-123' });

      const { verifySecureCode } = await import('@/lib/actions/auth/password');
      const result = await verifySecureCode('123456');

      assertSuccess(result);
      expect(result.data).toBe('reset-token-123');
    });

    it('should sanitize code (numeric only)', async () => {
      mockFetchResponse({ token: 'token' });

      const { verifySecureCode } = await import('@/lib/actions/auth/password');
      await verifySecureCode('12-34-56');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          body: JSON.stringify({ code: '123456' }),
        }),
      );
    });

    it('should return error for invalid code', async () => {
      mockFetchResponse({ message: 'Invalid code' }, { status: 400, ok: false });

      const { verifySecureCode } = await import('@/lib/actions/auth/password');
      const result = await verifySecureCode('000000');

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const { verifySecureCode } = await import('@/lib/actions/auth/password');
      const result = await verifySecureCode('123456');

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const { shouldRefreshToken } = await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(false);
      mockCookieStore.get.mockReturnValue({ value: 'access-token' });

      mockFetchResponse({});

      const { changePassword } = await import('@/lib/actions/auth/password');
      const result = await changePassword({
        currentPassword: 'oldpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      });

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://api.test.com/auth/change-password',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer access-token',
          }),
        }),
      );
    });

    it('should return error if not authenticated', async () => {
      mockCookieStore.get.mockReturnValue(undefined);

      const { changePassword } = await import('@/lib/actions/auth/password');
      const result = await changePassword({
        currentPassword: 'oldpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      });

      assertFailure(result);
      expect(result.error.type).toBe('UNAUTHORIZED');
    });

    it('should return error on API failure', async () => {
      const { shouldRefreshToken } = await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(false);
      mockCookieStore.get.mockReturnValue({ value: 'access-token' });

      mockFetchResponse(
        { message: 'Current password incorrect' },
        { status: 400, ok: false },
      );

      const { changePassword } = await import('@/lib/actions/auth/password');
      const result = await changePassword({
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      });

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      const { shouldRefreshToken } = await import('@/lib/actions/auth/jwt');
      (shouldRefreshToken as Mock).mockReturnValue(false);
      mockCookieStore.get.mockReturnValue({ value: 'access-token' });

      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const { changePassword } = await import('@/lib/actions/auth/password');
      const result = await changePassword({
        currentPassword: 'oldpassword',
        newPassword: 'newpassword',
        confirmPassword: 'newpassword',
      });

      assertFailure(result);
      expect(result.error.type).toBe('NETWORK_ERROR');
    });
  });
});
