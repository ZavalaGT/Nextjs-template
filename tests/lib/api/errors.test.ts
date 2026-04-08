import { describe, expect, it } from 'vitest';

import {
  ApiError,
  createApiErrorFromResponse,
  createNetworkError,
  getErrorMessage,
  isApiError,
} from '@/lib/api/errors';

describe('API Errors', () => {
  describe('ApiError', () => {
    it('should create an error with correct properties', () => {
      const error = new ApiError(
        'Test error',
        'VALIDATION_ERROR',
        400,
        'VALIDATION_001',
        {
          email: ['Invalid email format'],
        },
      );

      expect(error.message).toBe('Test error');
      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_001');
      expect(error.errors).toEqual({ email: ['Invalid email format'] });
      expect(error.name).toBe('ApiError');
    });

    it('should check error type with is()', () => {
      const error = new ApiError('Auth error', 'AUTH_ERROR', 401);

      expect(error.is('AUTH_ERROR')).toBe(true);
      expect(error.is('VALIDATION_ERROR')).toBe(false);
    });

    it('should identify auth errors with isAuthError()', () => {
      const authError = new ApiError('Unauthorized', 'AUTH_ERROR', 401);
      const forbiddenError = new ApiError('Forbidden', 'FORBIDDEN', 403);
      const validationError = new ApiError('Invalid', 'VALIDATION_ERROR', 400);

      expect(authError.isAuthError()).toBe(true);
      expect(forbiddenError.isAuthError()).toBe(true);
      expect(validationError.isAuthError()).toBe(false);
    });

    it('should get field error with getFieldError()', () => {
      const error = new ApiError('Validation error', 'VALIDATION_ERROR', 400, undefined, {
        email: ['Email is required', 'Email is invalid'],
        password: ['Password too short'],
      });

      expect(error.getFieldError('email')).toBe('Email is required');
      expect(error.getFieldError('password')).toBe('Password too short');
      expect(error.getFieldError('name')).toBeUndefined();
    });

    it('should serialize to JSON correctly', () => {
      const error = new ApiError('Test', 'SERVER_ERROR', 500, 'ERR_500');

      const json = error.toJSON();

      expect(json).toEqual({
        message: 'Test',
        code: 'ERR_500',
        errors: undefined,
        statusCode: 500,
      });
    });
  });

  describe('createApiErrorFromResponse', () => {
    it('should create error from 400 response', async () => {
      const response = new Response(
        JSON.stringify({ message: 'Bad request', code: 'BAD_REQ' }),
        {
          status: 400,
          statusText: 'Bad Request',
          headers: { 'Content-Type': 'application/json' },
        },
      );

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.message).toBe('Bad request');
      expect(error.code).toBe('BAD_REQ');
    });

    it('should create error from 401 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        statusText: 'Unauthorized',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('AUTH_ERROR');
      expect(error.statusCode).toBe(401);
    });

    it('should create error from 403 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Forbidden' }), {
        status: 403,
        statusText: 'Forbidden',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('FORBIDDEN');
    });

    it('should create error from 404 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Not found' }), {
        status: 404,
        statusText: 'Not Found',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('NOT_FOUND');
    });

    it('should create error from 500 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Internal error' }), {
        status: 500,
        statusText: 'Internal Server Error',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('SERVER_ERROR');
    });

    it('should handle non-JSON response', async () => {
      const response = new Response('Plain text error', {
        status: 500,
        statusText: 'Internal Server Error',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.message).toBe('Internal Server Error');
    });

    it('should extract validation errors from response', async () => {
      const response = new Response(
        JSON.stringify({
          message: 'Validation failed',
          errors: { email: ['Invalid email'] },
        }),
        {
          status: 400,
          statusText: 'Bad Request',
        },
      );

      const error = await createApiErrorFromResponse(response);

      expect(error.errors).toEqual({ email: ['Invalid email'] });
    });

    it('should create TIMEOUT_ERROR from 408 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Request Timeout' }), {
        status: 408,
        statusText: 'Request Timeout',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('TIMEOUT_ERROR');
      expect(error.statusCode).toBe(408);
      expect(error.message).toBe('Request Timeout');
    });

    it('should create UNKNOWN_ERROR for unrecognized status code', async () => {
      const response = new Response(JSON.stringify({ message: 'I am a teapot' }), {
        status: 418,
        statusText: "I'm a Teapot",
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('UNKNOWN_ERROR');
      expect(error.statusCode).toBe(418);
      expect(error.message).toBe('I am a teapot');
    });

    it('should create SERVER_ERROR from 502 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Bad Gateway' }), {
        status: 502,
        statusText: 'Bad Gateway',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(502);
    });

    it('should create SERVER_ERROR from 503 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Service Unavailable' }), {
        status: 503,
        statusText: 'Service Unavailable',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(503);
    });

    it('should create SERVER_ERROR from 504 response', async () => {
      const response = new Response(JSON.stringify({ message: 'Gateway Timeout' }), {
        status: 504,
        statusText: 'Gateway Timeout',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(504);
    });

    it('should use statusText when response has no message and JSON parse fails', async () => {
      const response = new Response('', {
        status: 408,
        statusText: 'Request Timeout',
      });

      const error = await createApiErrorFromResponse(response);

      expect(error.type).toBe('TIMEOUT_ERROR');
      expect(error.message).toBe('Request Timeout');
    });
  });

  describe('createNetworkError', () => {
    it('should create timeout error for AbortError', () => {
      const abortError = new Error('Aborted');
      abortError.name = 'AbortError';

      const error = createNetworkError(abortError);

      expect(error.type).toBe('TIMEOUT_ERROR');
      expect(error.message).toBe('La solicitud fue cancelada');
    });

    it('should create network error for other errors', () => {
      const networkError = new Error('Failed to fetch');

      const error = createNetworkError(networkError);

      expect(error.type).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Failed to fetch');
    });

    it('should handle error without message', () => {
      const emptyError = new Error('');

      const error = createNetworkError(emptyError);

      expect(error.type).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Error de conexión');
    });
  });

  describe('isApiError', () => {
    it('should return true for ApiError instances', () => {
      const error = new ApiError('Test', 'SERVER_ERROR', 500);

      expect(isApiError(error)).toBe(true);
    });

    it('should return false for regular Error', () => {
      const error = new Error('Regular error');

      expect(isApiError(error)).toBe(false);
    });

    it('should return false for non-error values', () => {
      expect(isApiError(null)).toBe(false);
      expect(isApiError(undefined)).toBe(false);
      expect(isApiError('string')).toBe(false);
      expect(isApiError({ message: 'object' })).toBe(false);
    });
  });

  describe('getErrorMessage', () => {
    it('should return appropriate message for NETWORK_ERROR', () => {
      const error = new ApiError('Original', 'NETWORK_ERROR', 0);
      expect(getErrorMessage(error)).toBe(
        'Error de conexión. Verifica tu internet e intenta de nuevo.',
      );
    });

    it('should return appropriate message for TIMEOUT_ERROR', () => {
      const error = new ApiError('Original', 'TIMEOUT_ERROR', 0);
      expect(getErrorMessage(error)).toBe(
        'La solicitud tardó demasiado. Intenta de nuevo.',
      );
    });

    it('should return appropriate message for AUTH_ERROR', () => {
      const error = new ApiError('Original', 'AUTH_ERROR', 401);
      expect(getErrorMessage(error)).toBe(
        'Tu sesión ha expirado. Inicia sesión de nuevo.',
      );
    });

    it('should return appropriate message for FORBIDDEN', () => {
      const error = new ApiError('Original', 'FORBIDDEN', 403);
      expect(getErrorMessage(error)).toBe('No tienes permiso para realizar esta acción.');
    });

    it('should return appropriate message for NOT_FOUND', () => {
      const error = new ApiError('Original', 'NOT_FOUND', 404);
      expect(getErrorMessage(error)).toBe('El recurso solicitado no fue encontrado.');
    });

    it('should return original message for VALIDATION_ERROR', () => {
      const error = new ApiError('El email ya está registrado', 'VALIDATION_ERROR', 400);
      expect(getErrorMessage(error)).toBe('El email ya está registrado');
    });

    it('should return appropriate message for SERVER_ERROR', () => {
      const error = new ApiError('Original', 'SERVER_ERROR', 500);
      expect(getErrorMessage(error)).toBe('Error del servidor. Intenta más tarde.');
    });

    it('should return original message for UNKNOWN_ERROR', () => {
      const error = new ApiError('Something weird happened', 'UNKNOWN_ERROR', 418);
      expect(getErrorMessage(error)).toBe('Something weird happened');
    });
  });
});
