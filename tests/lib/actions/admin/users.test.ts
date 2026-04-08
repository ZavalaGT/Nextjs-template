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

import { blockUser, getUsers } from '@/lib/actions/admin/users';
import { getAccessToken } from '@/lib/actions/auth/session';

const mockGetAccessToken = vi.mocked(getAccessToken);

const mockUser: UserProfile = {
  id: 'user-1',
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

const mockPagination = {
  page: 1,
  page_size: 10,
  total_items: 1,
  total_pages: 1,
  has_next: false,
  has_previous: false,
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

describe('admin/users', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    process.env.AUTH_API_URL = 'http://api.test.com';
    mockGetAccessToken.mockResolvedValue({ success: true, data: 'mock-token' });
  });

  describe('getUsers', () => {
    it('should fetch users successfully', async () => {
      mockFetchResponse({
        success: true,
        data: [mockUser],
        meta: { pagination: mockPagination },
      });

      const result = await getUsers();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.users).toEqual([mockUser]);
        expect(result.data.pagination).toEqual(mockPagination);
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/admin/users?'),
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('should pass pagination params', async () => {
      mockFetchResponse({
        success: true,
        data: [],
        meta: { pagination: mockPagination },
      });

      await getUsers(3, 20);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('page=3'),
        expect.any(Object),
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('limit=20'),
        expect.any(Object),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await getUsers();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('UNAUTHORIZED');
      }
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Forbidden' }, { status: 403, ok: false });

      const result = await getUsers();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('FORBIDDEN');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await getUsers();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await getUsers();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });
  });

  describe('blockUser', () => {
    it('should block user successfully', async () => {
      mockFetchResponse({ success: true });

      const result = await blockUser('user-1');

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/admin/users/user-1/block'),
        expect.objectContaining({ method: 'PATCH' }),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await blockUser('user-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('UNAUTHORIZED');
      }
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Not found' }, { status: 401, ok: false });

      const result = await blockUser('nonexistent');

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await blockUser('user-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });
  });
});
