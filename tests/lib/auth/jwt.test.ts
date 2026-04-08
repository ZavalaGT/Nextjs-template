import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  decodeJWT,
  getRoleFromToken,
  getTokenExpirationTime,
  getUserFromToken,
  hasRole,
  isTokenExpired,
  isValidTokenStructure,
  shouldRefreshToken,
  tokenHasRole,
} from '@/lib/actions/auth/jwt';
import type { JWTPayload, UserRole } from '@/types/auth';

/**
 * Helper to create a valid JWT token for testing
 */
function createMockJWT(payload: JWTPayload): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadEncoded = btoa(JSON.stringify(payload));
  const signature = 'mock-signature';
  return `${header}.${payloadEncoded}.${signature}`;
}

/**
 * Helper to create a payload with custom expiration
 */
function createPayload(overrides: Partial<JWTPayload> = {}): JWTPayload {
  const now = Math.floor(Date.now() / 1000);
  return {
    sub: 'user-123',
    type: 'user',
    scopes: [],
    iss: 'my-app',
    iat: now,
    exp: now + 3600, // 1 hour from now
    token_type: 'access',
    company_id: 'company-1',
    ...overrides,
  };
}

describe('JWT Utilities', () => {
  describe('decodeJWT', () => {
    it('should decode a valid JWT token', () => {
      const payload = createPayload();
      const token = createMockJWT(payload);

      const result = decodeJWT(token);

      expect(result).toEqual(payload);
    });

    it('should return null for invalid token format', () => {
      expect(decodeJWT('invalid-token')).toBeNull();
      expect(decodeJWT('only.two.parts.missing')).toBeNull();
      expect(decodeJWT('')).toBeNull();
    });

    it('should return null for malformed base64 payload', () => {
      const token = 'header.!!!invalid-base64!!!.signature';
      expect(decodeJWT(token)).toBeNull();
    });

    it('should handle URL-safe base64 encoding', () => {
      const payload = createPayload({ company_id: 'comp+special/id=' });
      const token = createMockJWT(payload);

      const result = decodeJWT(token);

      expect(result?.company_id).toBe('comp+special/id=');
    });
  });

  describe('isTokenExpired', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return false for a valid non-expired token', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) + 3600 });
      const token = createMockJWT(payload);

      expect(isTokenExpired(token)).toBe(false);
    });

    it('should return true for an expired token', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) - 60 }); // Expired 1 minute ago
      const token = createMockJWT(payload);

      expect(isTokenExpired(token)).toBe(true);
    });

    it('should return true for invalid token', () => {
      expect(isTokenExpired('invalid-token')).toBe(true);
    });

    it('should return true when token expires exactly now', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) });
      const token = createMockJWT(payload);

      expect(isTokenExpired(token)).toBe(true);
    });
  });

  describe('shouldRefreshToken', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return false for token with plenty of time left', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) + 3600 }); // 1 hour left
      const token = createMockJWT(payload);

      expect(shouldRefreshToken(token)).toBe(false);
    });

    it('should return true when token will expire within 30 seconds', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) + 25 }); // 25 seconds left
      const token = createMockJWT(payload);

      expect(shouldRefreshToken(token)).toBe(true);
    });

    it('should return false when token has more than 30 seconds left', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) + 60 }); // 60 seconds left
      const token = createMockJWT(payload);

      expect(shouldRefreshToken(token)).toBe(false);
    });

    it('should return true for invalid token', () => {
      expect(shouldRefreshToken('invalid-token')).toBe(true);
    });

    it('should return true for already expired token', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) - 60 });
      const token = createMockJWT(payload);

      expect(shouldRefreshToken(token)).toBe(true);
    });
  });

  describe('getTokenExpirationTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return remaining time in milliseconds', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const expInSeconds = Math.floor(now / 1000) + 3600;
      const payload = createPayload({ exp: expInSeconds });
      const token = createMockJWT(payload);

      const result = getTokenExpirationTime(token);

      // Allow small variance due to millisecond truncation in exp (seconds)
      expect(result).toBeGreaterThanOrEqual(3599000);
      expect(result).toBeLessThanOrEqual(3600000);
    });

    it('should return 0 for expired token', () => {
      const now = Date.now();
      vi.setSystemTime(now);

      const payload = createPayload({ exp: Math.floor(now / 1000) - 60 });
      const token = createMockJWT(payload);

      expect(getTokenExpirationTime(token)).toBe(0);
    });

    it('should return null for invalid token', () => {
      expect(getTokenExpirationTime('invalid-token')).toBeNull();
    });
  });

  describe('getRoleFromToken', () => {
    it('should return the role from a valid token', () => {
      const payload = createPayload({ type: 'admin' });
      const token = createMockJWT(payload);

      expect(getRoleFromToken(token)).toBe('admin');
    });

    it('should return null for invalid token', () => {
      expect(getRoleFromToken('invalid-token')).toBeNull();
    });

    it('should handle different role types', () => {
      const roles: UserRole[] = ['user', 'admin', 'administrator'];

      roles.forEach((role) => {
        const payload = createPayload({ type: role });
        const token = createMockJWT(payload);
        expect(getRoleFromToken(token)).toBe(role);
      });
    });
  });

  describe('getUserFromToken', () => {
    it('should return user object from valid token', () => {
      const payload = createPayload({
        sub: 'user-456',
        type: 'user',
      });
      const token = createMockJWT(payload);

      const result = getUserFromToken(token);

      expect(result).toEqual({
        id: 'user-456',
        email: '',
        role: 'user',
      });
    });

    it('should return null for invalid token', () => {
      expect(getUserFromToken('invalid-token')).toBeNull();
    });
  });

  describe('isValidTokenStructure', () => {
    it('should return true for valid token structure', () => {
      const payload = createPayload();
      const token = createMockJWT(payload);

      expect(isValidTokenStructure(token)).toBe(true);
    });

    it('should return false for invalid token format', () => {
      expect(isValidTokenStructure('invalid')).toBe(false);
      expect(isValidTokenStructure('only.two')).toBe(false);
      expect(isValidTokenStructure('')).toBe(false);
    });

    it('should return false for non-string input', () => {
      expect(isValidTokenStructure(null as unknown as string)).toBe(false);
      expect(isValidTokenStructure(undefined as unknown as string)).toBe(false);
      expect(isValidTokenStructure(123 as unknown as string)).toBe(false);
    });

    it('should return false for token missing required fields', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payloadWithoutSub = btoa(
        JSON.stringify({ type: 'user', iat: 123, exp: 456 }),
      );
      const token = `${header}.${payloadWithoutSub}.signature`;

      expect(isValidTokenStructure(token)).toBe(false);
    });
  });

  describe('hasRole', () => {
    it('should return true when user has required role', () => {
      expect(hasRole('admin', ['admin', 'user'])).toBe(true);
      expect(hasRole('user', ['user'])).toBe(true);
    });

    it('should return false when user does not have required role', () => {
      expect(hasRole('user', ['admin'])).toBe(false);
      expect(hasRole('administrator', ['admin', 'user'])).toBe(false);
    });

    it('should return true when no roles are required', () => {
      expect(hasRole('user', [])).toBe(true);
      expect(hasRole('admin', [])).toBe(true);
    });
  });

  describe('tokenHasRole', () => {
    it('should return true when token role matches required roles', () => {
      const payload = createPayload({ type: 'admin' });
      const token = createMockJWT(payload);

      expect(tokenHasRole(token, ['admin'])).toBe(true);
      expect(tokenHasRole(token, ['admin', 'user'])).toBe(true);
    });

    it('should return false when token role does not match', () => {
      const payload = createPayload({ type: 'user' });
      const token = createMockJWT(payload);

      expect(tokenHasRole(token, ['admin'])).toBe(false);
    });

    it('should return false for invalid token', () => {
      expect(tokenHasRole('invalid-token', ['admin'])).toBe(false);
    });

    it('should return true when no roles are required', () => {
      const payload = createPayload({ type: 'user' });
      const token = createMockJWT(payload);

      expect(tokenHasRole(token, [])).toBe(true);
    });
  });
});
