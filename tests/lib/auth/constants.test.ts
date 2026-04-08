import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createAuthError,
  getApiUrl,
  getRedirectByUserType,
  handleApiError,
} from '@/lib/actions/auth/constants';

describe('auth constants', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getApiUrl', () => {
    it('should return AUTH_API_URL if set', () => {
      vi.stubEnv('AUTH_API_URL', 'http://auth-api.test.com');
      vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://public-api.test.com');

      expect(getApiUrl()).toBe('http://auth-api.test.com');
    });

    it('should return NEXT_PUBLIC_API_URL if AUTH_API_URL not set', () => {
      vi.stubEnv('AUTH_API_URL', '');
      vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://public-api.test.com');

      expect(getApiUrl()).toBe('http://public-api.test.com');
    });

    it('should throw error if no API URL configured', () => {
      vi.stubEnv('AUTH_API_URL', '');
      vi.stubEnv('NEXT_PUBLIC_API_URL', '');

      expect(() => getApiUrl()).toThrow('API URL not configured');
    });
  });

  describe('createAuthError', () => {
    it('should create auth error with type and message', () => {
      const error = createAuthError('INVALID_CREDENTIALS', 'Invalid credentials');

      expect(error.type).toBe('INVALID_CREDENTIALS');
      expect(error.message).toBe('Invalid credentials');
      expect(error.statusCode).toBeUndefined();
    });

    it('should create auth error with status code', () => {
      const error = createAuthError('SERVER_ERROR', 'Server error', 500);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.message).toBe('Server error');
      expect(error.statusCode).toBe(500);
    });
  });

  describe('handleApiError', () => {
    it('should handle 400 status as VALIDATION_ERROR', () => {
      const error = handleApiError(400, 'Invalid data');

      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.message).toBe('Invalid data');
      expect(error.statusCode).toBe(400);
    });

    it('should handle 400 status with default message', () => {
      const error = handleApiError(400);

      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.message).toBe('Datos inválidos');
    });

    it('should handle 401 status as INVALID_CREDENTIALS', () => {
      const error = handleApiError(401, 'Bad credentials');

      expect(error.type).toBe('INVALID_CREDENTIALS');
      expect(error.message).toBe('Bad credentials');
      expect(error.statusCode).toBe(401);
    });

    it('should handle 401 status with default message', () => {
      const error = handleApiError(401);

      expect(error.type).toBe('INVALID_CREDENTIALS');
      expect(error.message).toBe('Credenciales inválidas');
    });

    it('should handle 403 status as FORBIDDEN', () => {
      const error = handleApiError(403, 'Access denied');

      expect(error.type).toBe('FORBIDDEN');
      expect(error.message).toBe('Access denied');
      expect(error.statusCode).toBe(403);
    });

    it('should handle 403 status with default message', () => {
      const error = handleApiError(403);

      expect(error.type).toBe('FORBIDDEN');
      expect(error.message).toBe('Acceso denegado');
    });

    it('should handle 500 status as SERVER_ERROR', () => {
      const error = handleApiError(500, 'Internal error');

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.message).toBe('Internal error');
      expect(error.statusCode).toBe(500);
    });

    it('should handle 500 status with default message', () => {
      const error = handleApiError(500);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.message).toBe('Error del servidor');
    });

    it('should handle unknown status as NETWORK_ERROR', () => {
      const error = handleApiError(502, 'Gateway error');

      expect(error.type).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Gateway error');
      expect(error.statusCode).toBe(502);
    });

    it('should handle unknown status with default message', () => {
      const error = handleApiError(503);

      expect(error.type).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Error de conexión');
    });
  });

  describe('getRedirectByUserType', () => {
    it('should return /admin for admin user type', () => {
      expect(getRedirectByUserType('admin')).toBe('/admin');
    });

    it('should return /admin for administrator user type', () => {
      expect(getRedirectByUserType('administrator')).toBe('/admin');
    });

    it('should return /home for user user type', () => {
      expect(getRedirectByUserType('user')).toBe('/home');
    });

    it('should return /profile for unknown user type', () => {
      expect(getRedirectByUserType('unknown_type')).toBe('/profile');
    });
  });
});
