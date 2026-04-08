import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Permission, Role } from '@/types/admin';

// Mock admin roles actions
vi.mock('@/lib/actions/admin/roles', () => ({
  getRoles: vi.fn(),
  getPermissions: vi.fn(),
}));

import {
  RolesPermissionsProvider,
  useRolesPermissions,
} from '@/hooks/use-roles-permissions';
import { getPermissions, getRoles } from '@/lib/actions/admin/roles';

const mockGetRoles = vi.mocked(getRoles);
const mockGetPermissions = vi.mocked(getPermissions);

const mockRoles: Role[] = [
  {
    id: 'role-1',
    name: 'Admin',
    description: 'Administrator',
    is_system: true,
    company_id: 'company-1',
    permissions: [],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    status: 'active',
  },
  {
    id: 'role-2',
    name: 'Editor',
    description: 'Content Editor',
    is_system: false,
    company_id: 'company-1',
    permissions: [],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    status: 'active',
  },
];

const mockPermissions: Permission[] = [
  {
    id: 'perm-1',
    code: 'users.read',
    name: 'Read Users',
    description: null,
    module: 'users',
  },
  {
    id: 'perm-2',
    code: 'users.write',
    name: 'Write Users',
    description: null,
    module: 'users',
  },
  {
    id: 'perm-3',
    code: 'roles.read',
    name: 'Read Roles',
    description: null,
    module: 'roles',
  },
];

function createWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <RolesPermissionsProvider>{children}</RolesPermissionsProvider>;
  };
}

describe('useRolesPermissions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetRoles.mockResolvedValue({
      success: true,
      data: { roles: mockRoles, pagination: null },
    });
    mockGetPermissions.mockResolvedValue({
      success: true,
      data: mockPermissions,
    });
  });

  it('should throw error when used outside provider', () => {
    expect(() => {
      renderHook(() => useRolesPermissions());
    }).toThrow('useRolesPermissions must be used within a RolesPermissionsProvider');
  });

  it('should load roles and permissions', async () => {
    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.roles).toEqual(mockRoles);
    expect(result.current.permissions).toEqual(mockPermissions);
    expect(result.current.error).toBeNull();
  });

  it('should set error when roles fetch fails', async () => {
    mockGetRoles.mockResolvedValue({
      success: false,
      error: { type: 'NETWORK_ERROR', message: 'Error al obtener roles' },
    });

    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('Error al obtener roles');
    expect(result.current.roles).toEqual([]);
  });

  it('should set error when permissions fetch fails', async () => {
    mockGetPermissions.mockResolvedValue({
      success: false,
      error: { type: 'NETWORK_ERROR', message: 'Error al obtener permisos' },
    });

    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe('Error al obtener permisos');
    expect(result.current.permissions).toEqual([]);
  });

  it('should get role by id', async () => {
    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.getRoleById('role-1')).toEqual(mockRoles[0]);
    expect(result.current.getRoleById('nonexistent')).toBeUndefined();
  });

  it('should get permissions by module', async () => {
    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const usersPermissions = result.current.getPermissionsByModule('users');
    expect(usersPermissions).toHaveLength(2);
    expect(usersPermissions[0]!.code).toBe('users.read');

    const rolesPermissions = result.current.getPermissionsByModule('roles');
    expect(rolesPermissions).toHaveLength(1);

    const emptyPermissions = result.current.getPermissionsByModule('nonexistent');
    expect(emptyPermissions).toHaveLength(0);
  });

  it('should refresh data', async () => {
    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const newRole: Role = {
      id: 'role-3',
      name: 'Viewer',
      description: 'Viewer role',
      is_system: false,
      company_id: 'company-1',
      permissions: [],
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      status: 'active',
    };

    mockGetRoles.mockResolvedValue({
      success: true,
      data: { roles: [...mockRoles, newRole], pagination: null },
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.roles).toHaveLength(3);
  });

  it('should keep first error when both fetches fail', async () => {
    mockGetRoles.mockResolvedValue({
      success: false,
      error: { type: 'NETWORK_ERROR', message: 'Roles error' },
    });
    mockGetPermissions.mockResolvedValue({
      success: false,
      error: { type: 'NETWORK_ERROR', message: 'Permissions error' },
    });

    const { result } = renderHook(() => useRolesPermissions(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // First error (roles) should be set
    expect(result.current.error).toBe('Roles error');
  });
});
