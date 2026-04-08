import { beforeEach, expect, type Mock, vi } from 'vitest';

import type { AuthError, AuthResult } from '@/types/auth';

// Mock fetch - create it here to avoid import issues
export const mockFetch: Mock = vi.fn();

/**
 * Type assertion helper for AuthResult.
 * Narrows the type to success case after asserting.
 */
export function assertSuccess<T>(
  result: AuthResult<T>,
): asserts result is { success: true; data: T } {
  expect(result.success).toBe(true);
  if (!result.success) {
    throw new Error(`Expected success but got error: ${result.error.message}`);
  }
}

/**
 * Type assertion helper for AuthResult failure case.
 * Narrows the type to error case after asserting.
 */
export function assertFailure<T>(
  result: AuthResult<T>,
): asserts result is { success: false; error: AuthError } {
  expect(result.success).toBe(false);
  if (result.success) {
    throw new Error('Expected failure but got success');
  }
}
global.fetch = mockFetch;

// Mock the jwt module
vi.mock('@/lib/actions/auth/jwt', () => ({
  decodeJWT: vi.fn(),
  getUserFromToken: vi.fn(),
  isTokenExpired: vi.fn(),
  shouldRefreshToken: vi.fn(),
  getRoleFromToken: vi.fn(),
  getTokenExpirationTime: vi.fn(),
  isValidTokenStructure: vi.fn(),
  hasRole: vi.fn(),
  tokenHasRole: vi.fn(),
}));

// Mock the utils module (keep getCookieWithFallback real so it uses mocked cookies)
vi.mock('@/lib/actions/auth/utils', async () => {
  const actual = await vi.importActual('@/lib/actions/auth/utils');
  return {
    ...actual,
    storeTokens: vi.fn(),
    clearTokens: vi.fn(),
  };
});

// Mock fetchWithLogger to delegate to global fetch (avoids logging noise)
vi.mock('@/lib/api/fetch-interceptor', () => ({
  fetchWithLogger: vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, init),
  ),
}));

// Mock getUserProfile for login tests
vi.mock('@/lib/actions/auth/profile', () => ({
  getUserProfile: vi.fn(),
}));

// Mock cookies
export const mockCookieStore: {
  get: Mock;
  set: Mock;
  delete: Mock;
} = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

vi.mock('next/headers', () => ({
  cookies: vi.fn(() => Promise.resolve(mockCookieStore)),
}));

// Store original env
const originalEnv = process.env;

/**
 * Setup function to be called in beforeEach of auth tests
 */
export function setupAuthTests() {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    mockCookieStore.get.mockReset();
    mockCookieStore.set.mockReset();
    mockCookieStore.delete.mockReset();
    process.env = { ...originalEnv, AUTH_API_URL: 'http://api.test.com' };
  });
}

// Helper to create mock fetch responses
export function mockFetchResponse<T>(
  data: T,
  options?: { status?: number; ok?: boolean },
): Mock {
  const response = {
    ok: options?.ok ?? true,
    status: options?.status ?? 200,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
    headers: new Headers({ 'content-type': 'application/json' }),
  };
  mockFetch.mockResolvedValueOnce(response);
  return mockFetch;
}

export function mockFetchError(error: Error): Mock {
  mockFetch.mockRejectedValueOnce(error);
  return mockFetch;
}

// Re-export commonly used items
export { Mock, vi };
