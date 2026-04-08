import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { UserProfile } from '@/types/auth';

// Mock dependencies
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

vi.mock('@/lib/api/fetch-interceptor', () => ({
  fetchWithLogger: vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, init),
  ),
}));

vi.mock('@/lib/logger', () => ({
  logger: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock('@/lib/actions/auth/session', () => ({
  getAccessToken: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: vi.fn(() => Promise.resolve({ get: vi.fn(), set: vi.fn(), delete: vi.fn() })),
}));

import { getUserProfile } from '@/lib/actions/auth/profile';
import { getAccessToken } from '@/lib/actions/auth/session';

const mockGetAccessToken = vi.mocked(getAccessToken);

const mockProfile: UserProfile = {
  id: 'user-123',
  email: 'test@example.com',
  first_name: 'Test',
  last_name_paternal: 'User',
  last_name_maternal: '',
  full_name: 'Test User',
  phone: '',
  user_type: 'user',
  is_active: true,
  company_id: 'company-1',
  role_id: 'role-1',
  scopes: [],
  last_login_at: null,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  status: 'active',
};

function mockFetchResponse(data: unknown, options?: { status?: number; ok?: boolean }) {
  mockFetch.mockResolvedValueOnce({
    ok: options?.ok ?? true,
    status: options?.status ?? 200,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
    headers: new Headers({ 'content-type': 'application/json' }),
  });
}

describe('getUserProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    process.env.AUTH_API_URL = 'http://api.test.com';
    mockGetAccessToken.mockResolvedValue({ success: true, data: 'mock-access-token' });
  });

  it('should return user profile successfully', async () => {
    mockFetchResponse({ success: true, data: mockProfile });

    const result = await getUserProfile();

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(mockProfile);
    }
    expect(mockFetch).toHaveBeenCalledWith(
      'http://api.test.com/auth/me',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer mock-access-token',
        }),
      }),
    );
  });

  it('should return error when no access token', async () => {
    mockGetAccessToken.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
    });

    const result = await getUserProfile();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('UNAUTHORIZED');
    }
  });

  it('should return error on API error response', async () => {
    mockFetchResponse({ message: 'Forbidden' }, { status: 403, ok: false });

    const result = await getUserProfile();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('FORBIDDEN');
    }
  });

  it('should return error for invalid server response', async () => {
    mockFetchResponse({ success: false, data: null });

    const result = await getUserProfile();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('SERVER_ERROR');
    }
  });

  it('should return network error on fetch failure', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    const result = await getUserProfile();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('NETWORK_ERROR');
    }
  });

  it('should handle JSON parse failure on error response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.reject(new Error('parse error')),
      headers: new Headers({ 'content-type': 'application/json' }),
    });

    const result = await getUserProfile();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('SERVER_ERROR');
    }
  });
});
