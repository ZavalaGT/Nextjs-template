/// <reference types="vitest/globals" />
import '@testing-library/jest-dom/vitest';

import { type Mock, vi } from 'vitest';

// Mock ResizeObserver
class ResizeObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

global.ResizeObserver = ResizeObserverMock;

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
}));

// Mock next/headers (for server components)
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  })),
  headers: vi.fn(() => new Headers()),
}));

// Mock fetch globally
const mockFetch: Mock = vi.fn();
global.fetch = mockFetch;

// Reset mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
  mockFetch.mockReset();
});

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

export { mockFetch };
