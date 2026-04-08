import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';

import { mockFetch, mockFetchResponse } from '../../setup';

describe('API Client', () => {
  beforeEach(() => {
    vi.stubEnv('API_URL', 'https://api.example.com');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('GET requests', () => {
    it('should make GET request to correct URL', async () => {
      mockFetchResponse({ data: 'test' });

      await apiClient.get('/users');

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        }),
      );
    });

    it('should include authorization header when token is provided', async () => {
      mockFetchResponse({ data: 'test' });

      await apiClient.get('/users', undefined, 'my-token');

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer my-token',
          }),
        }),
      );
    });

    it('should return parsed JSON response', async () => {
      const expectedData = { id: 1, name: 'John' };
      mockFetchResponse(expectedData);

      const result = await apiClient.get('/users/1');

      expect(result).toEqual(expectedData);
    });
  });

  describe('POST requests', () => {
    it('should make POST request with body', async () => {
      mockFetchResponse({ id: 1 });
      const body = { name: 'John', email: 'john@example.com' };

      await apiClient.post('/users', body);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(body),
        }),
      );
    });

    it('should include custom headers', async () => {
      mockFetchResponse({ success: true });

      await apiClient.post(
        '/users',
        { name: 'John' },
        { headers: { 'X-Custom': 'value' } },
      );

      expect(mockFetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Custom': 'value',
          }),
        }),
      );
    });
  });

  describe('PUT requests', () => {
    it('should make PUT request with body', async () => {
      mockFetchResponse({ updated: true });
      const body = { name: 'Updated Name' };

      await apiClient.put('/users/1', body);

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(body),
        }),
      );
    });
  });

  describe('PATCH requests', () => {
    it('should make PATCH request with body', async () => {
      mockFetchResponse({ patched: true });

      await apiClient.patch('/users/1', { status: 'active' });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/1'),
        expect.objectContaining({
          method: 'PATCH',
        }),
      );
    });
  });

  describe('DELETE requests', () => {
    it('should make DELETE request', async () => {
      mockFetchResponse({ deleted: true });

      await apiClient.delete('/users/1');

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/1',
        expect.objectContaining({
          method: 'DELETE',
        }),
      );
    });
  });

  describe('Error handling', () => {
    it('should throw ApiError on non-ok response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: () => Promise.resolve({ message: 'Validation error' }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      await expect(apiClient.post('/users', {})).rejects.toThrow(ApiError);
    });

    it('should handle 401 errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: () => Promise.resolve({ message: 'Token expired' }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      try {
        await apiClient.get('/protected');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).type).toBe('AUTH_ERROR');
        expect((error as ApiError).statusCode).toBe(401);
      }
    });

    it('should handle 404 errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: () => Promise.resolve({ message: 'User not found' }),
        headers: new Headers({ 'content-type': 'application/json' }),
      });

      try {
        await apiClient.get('/users/999');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).type).toBe('NOT_FOUND');
      }
    });

    it('should handle network errors', async () => {
      const networkError = new Error('Network error');
      networkError.name = 'AbortError';
      mockFetch.mockRejectedValueOnce(networkError);

      await expect(apiClient.get('/users')).rejects.toThrow(ApiError);
    });
  });

  describe('Empty responses', () => {
    it('should handle empty response body', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(), // No content-type header
      });

      const result = await apiClient.delete('/users/1');

      expect(result).toBeUndefined();
    });
  });

  describe('API_URL configuration', () => {
    it('should throw error when API_URL is not configured', async () => {
      vi.unstubAllEnvs();
      delete process.env.API_URL;
      delete process.env.NEXT_PUBLIC_API_URL;

      await expect(apiClient.get('/test')).rejects.toThrow('API_URL is not configured');
    });
  });
});
