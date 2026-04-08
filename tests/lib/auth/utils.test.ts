import { beforeEach, describe, expect, it, vi } from 'vitest';

import { clearTokens, storeTokens } from '@/lib/actions/auth/utils';

// Mock cookies
const mockSet = vi.fn();
const mockDelete = vi.fn();

vi.mock('next/headers', () => ({
  cookies: vi.fn(() =>
    Promise.resolve({
      set: mockSet,
      delete: mockDelete,
    }),
  ),
}));

describe('auth/utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('storeTokens', () => {
    it('should store access token in cookie', async () => {
      const response = {
        access_token: 'test-access-token',
        refresh_token: 'test-refresh-token',
        token_type: 'Bearer',
        expires_in: 3600,
      };

      await storeTokens(response);

      expect(mockSet).toHaveBeenCalledWith(
        'access-token',
        'test-access-token',
        expect.objectContaining({
          maxAge: 3600,
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
        }),
      );
    });

    it('should store refresh token in cookie with 30 day expiry', async () => {
      const response = {
        access_token: 'test-access-token',
        refresh_token: 'test-refresh-token',
        token_type: 'Bearer',
        expires_in: 3600,
      };

      await storeTokens(response);

      const thirtyDaysInSeconds = 30 * 24 * 60 * 60;

      expect(mockSet).toHaveBeenCalledWith(
        'refresh-token',
        'test-refresh-token',
        expect.objectContaining({
          maxAge: thirtyDaysInSeconds,
          httpOnly: true,
          sameSite: 'lax',
          path: '/',
        }),
      );
    });

    it('should call set twice for both tokens', async () => {
      const response = {
        access_token: 'access',
        refresh_token: 'refresh',
        token_type: 'Bearer',
        expires_in: 1800,
      };

      await storeTokens(response);

      expect(mockSet).toHaveBeenCalledTimes(2);
    });

    it('should use expires_in from response for access token', async () => {
      const response = {
        access_token: 'access',
        refresh_token: 'refresh',
        token_type: 'Bearer',
        expires_in: 7200, // 2 hours
      };

      await storeTokens(response);

      expect(mockSet).toHaveBeenCalledWith(
        'access-token',
        'access',
        expect.objectContaining({ maxAge: 7200 }),
      );
    });
  });

  describe('clearTokens', () => {
    it('should delete access token', async () => {
      await clearTokens();

      expect(mockDelete).toHaveBeenCalledWith('access-token');
    });

    it('should delete refresh token', async () => {
      await clearTokens();

      expect(mockDelete).toHaveBeenCalledWith('refresh-token');
    });

    it('should call delete twice for both tokens', async () => {
      await clearTokens();

      expect(mockDelete).toHaveBeenCalledTimes(2);
    });
  });
});
