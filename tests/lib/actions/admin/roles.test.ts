import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Permission, Role } from '@/types/admin';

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

import {
  createRole,
  getPermissions,
  getRoleById,
  getRoles,
  updateRole,
} from '@/lib/actions/admin/roles';
import { getAccessToken } from '@/lib/actions/auth/session';

const mockGetAccessToken = vi.mocked(getAccessToken);

const mockRole: Role = {
  id: 'role-1',
  name: 'Admin',
  description: 'Administrator role',
  is_system: false,
  company_id: 'company-1',
  permissions: [],
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  status: 'active',
};

const mockPermission: Permission = {
  id: 'perm-1',
  code: 'users.read',
  name: 'Read Users',
  description: 'Can read user list',
  module: 'users',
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

describe('admin/roles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    process.env.AUTH_API_URL = 'http://api.test.com';
    mockGetAccessToken.mockResolvedValue({ success: true, data: 'mock-token' });
  });

  describe('getRoles', () => {
    it('should fetch roles successfully', async () => {
      mockFetchResponse({
        success: true,
        data: [mockRole],
        meta: {
          pagination: {
            page: 1,
            page_size: 50,
            total_items: 1,
            total_pages: 1,
            has_next: false,
            has_previous: false,
          },
        },
      });

      const result = await getRoles();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.roles).toEqual([mockRole]);
        expect(result.data.pagination).toBeDefined();
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/role?'),
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('should pass pagination params', async () => {
      mockFetchResponse({
        success: true,
        data: [],
        meta: null,
      });

      await getRoles(2, 25);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('page=2'),
        expect.any(Object),
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('limit=25'),
        expect.any(Object),
      );
    });

    it('should return null pagination when meta is null', async () => {
      mockFetchResponse({
        success: true,
        data: [mockRole],
        meta: null,
      });

      const result = await getRoles();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.pagination).toBeNull();
      }
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await getRoles();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('UNAUTHORIZED');
      }
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Forbidden' }, { status: 403, ok: false });

      const result = await getRoles();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('FORBIDDEN');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await getRoles();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await getRoles();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });
  });

  describe('getPermissions', () => {
    it('should fetch permissions successfully', async () => {
      mockFetchResponse({
        success: true,
        data: [mockPermission],
        meta: null,
      });

      const result = await getPermissions();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual([mockPermission]);
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/roles/permissions'),
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await getPermissions();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('UNAUTHORIZED');
      }
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Server error' }, { status: 500, ok: false });

      const result = await getPermissions();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await getPermissions();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await getPermissions();

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });
  });

  describe('createRole', () => {
    const payload = {
      name: 'New Role',
      description: 'A new role',
      permission_codes: ['perm-1'],
    };

    it('should create role successfully', async () => {
      mockFetchResponse({ success: true, data: mockRole });

      const result = await createRole(payload);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockRole);
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/role'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await createRole(payload);

      expect(result.success).toBe(false);
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Validation error' }, { status: 400, ok: false });

      const result = await createRole(payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('VALIDATION_ERROR');
      }
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await createRole(payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await createRole(payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });
  });

  describe('getRoleById', () => {
    it('should fetch role by id successfully', async () => {
      mockFetchResponse({ success: true, data: mockRole });

      const result = await getRoleById('role-1');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(mockRole);
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/roles/role-1'),
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await getRoleById('role-1');

      expect(result.success).toBe(false);
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Not found' }, { status: 401, ok: false });

      const result = await getRoleById('nonexistent');

      expect(result.success).toBe(false);
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await getRoleById('role-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await getRoleById('role-1');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });
  });

  describe('updateRole', () => {
    const payload = {
      name: 'Updated Role',
      description: 'Updated description',
      permission_codes: ['perm-1', 'perm-2'],
    };

    it('should update role successfully', async () => {
      const updatedRole = { ...mockRole, name: 'Updated Role' };
      mockFetchResponse({ success: true, data: updatedRole });

      const result = await updateRole('role-1', payload);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('Updated Role');
      }
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/roles/role-1'),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      );
    });

    it('should return error when token fails', async () => {
      mockGetAccessToken.mockResolvedValue({
        success: false,
        error: { type: 'UNAUTHORIZED', message: 'No autenticado' },
      });

      const result = await updateRole('role-1', payload);

      expect(result.success).toBe(false);
    });

    it('should return error on API error', async () => {
      mockFetchResponse({ message: 'Bad request' }, { status: 400, ok: false });

      const result = await updateRole('role-1', payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('VALIDATION_ERROR');
      }
    });

    it('should return network error on fetch failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await updateRole('role-1', payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('NETWORK_ERROR');
      }
    });

    it('should return error for invalid server response', async () => {
      mockFetchResponse({ success: false, data: null });

      const result = await updateRole('role-1', payload);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.type).toBe('SERVER_ERROR');
      }
    });
  });
});
