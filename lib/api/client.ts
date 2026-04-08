/**
 * API Client
 * HTTP client for communicating with the external backend
 */

import { createApiErrorFromResponse, createNetworkError } from './errors';
import type { HttpMethod, RequestConfig } from './types';

/** Default timeout in milliseconds */
const DEFAULT_TIMEOUT = 30000;

/** Get base URL from environment */
function getBaseUrl(): string {
  const url = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error('API_URL is not configured');
  }
  return url;
}

/** Create abort controller with timeout */
function createTimeoutController(timeout: number): AbortController {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), timeout);
  return controller;
}

/** Make HTTP request */
async function request<T>(
  method: HttpMethod,
  endpoint: string,
  body?: unknown,
  config?: RequestConfig,
  accessToken?: string,
): Promise<T> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  const timeout = config?.timeout ?? DEFAULT_TIMEOUT;

  const controller = createTimeoutController(timeout);
  const signal = config?.signal ?? controller.signal;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...config?.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });

    if (!response.ok) {
      throw await createApiErrorFromResponse(response);
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw createNetworkError(error);
    }
    throw error;
  }
}

/**
 * API Client object with HTTP methods
 */
export const apiClient = {
  /**
   * GET request
   */
  get<T>(endpoint: string, config?: RequestConfig, accessToken?: string): Promise<T> {
    return request<T>('GET', endpoint, undefined, config, accessToken);
  },

  /**
   * POST request
   */
  post<T>(
    endpoint: string,
    body?: unknown,
    config?: RequestConfig,
    accessToken?: string,
  ): Promise<T> {
    return request<T>('POST', endpoint, body, config, accessToken);
  },

  /**
   * PUT request
   */
  put<T>(
    endpoint: string,
    body?: unknown,
    config?: RequestConfig,
    accessToken?: string,
  ): Promise<T> {
    return request<T>('PUT', endpoint, body, config, accessToken);
  },

  /**
   * PATCH request
   */
  patch<T>(
    endpoint: string,
    body?: unknown,
    config?: RequestConfig,
    accessToken?: string,
  ): Promise<T> {
    return request<T>('PATCH', endpoint, body, config, accessToken);
  },

  /**
   * DELETE request
   */
  delete<T>(endpoint: string, config?: RequestConfig, accessToken?: string): Promise<T> {
    return request<T>('DELETE', endpoint, undefined, config, accessToken);
  },
};

export type ApiClient = typeof apiClient;
