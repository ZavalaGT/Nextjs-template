import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  AuthProvider,
  useAuth,
  useRequireAuth,
  useRequireRole,
  useRole,
} from '@/hooks/use-auth';
import type { UserProfile } from '@/types/auth';

// Mock the auth actions module
vi.mock('@/lib/actions/auth', () => ({
  getUserProfile: vi.fn(),
  logout: vi.fn(),
}));

// Mock SessionExpiryDialog to avoid rendering issues in tests
vi.mock('@/components/session-expiry-dialog', () => ({
  SessionExpiryDialog: () => null,
}));

// Import mocked functions
import { getUserProfile, logout } from '@/lib/actions/auth';

const mockGetUserProfile = vi.mocked(getUserProfile);
const mockLogout = vi.mocked(logout);

// Mock router
const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const mockUser: UserProfile = {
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

const adminUser: UserProfile = {
  id: 'admin-123',
  email: 'admin@example.com',
  first_name: 'Admin',
  last_name_paternal: 'User',
  last_name_maternal: '',
  full_name: 'Admin User',
  phone: '',
  user_type: 'admin',
  is_active: true,
  company_id: 'company-1',
  role_id: 'role-admin',
  scopes: [],
  last_login_at: null,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  status: 'active',
};

function createWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <AuthProvider>{children}</AuthProvider>;
  };
}

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserProfile.mockResolvedValue({ success: true, data: mockUser });
  });

  it('should throw error when used outside AuthProvider', () => {
    expect(() => {
      renderHook(() => useAuth());
    }).toThrow('useAuth must be used within an AuthProvider');
  });

  it('should return user after session is loaded', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    // Initially loading
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('should return null user when session fails', async () => {
    mockGetUserProfile.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'Not authenticated' },
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should handle session error gracefully', async () => {
    mockGetUserProfile.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should logout and redirect', async () => {
    mockLogout.mockResolvedValue({ success: true, data: undefined });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(mockLogout).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/auth/login');
    expect(result.current.user).toBeNull();
  });

  it('should force logout even if server action fails', async () => {
    mockLogout.mockRejectedValue(new Error('Server error'));

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(mockPush).toHaveBeenCalledWith('/auth/login');
    expect(result.current.user).toBeNull();
  });

  it('should check role correctly', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.hasRole('user')).toBe(true);
    expect(result.current.hasRole('admin')).toBe(false);
    expect(result.current.hasRole(['user', 'admin'])).toBe(true);
    expect(result.current.hasRole(['admin', 'administrator'])).toBe(false);
  });

  it('should return false for hasRole when no user', async () => {
    mockGetUserProfile.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'Not authenticated' },
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.hasRole('user')).toBe(false);
  });

  it('should refresh session', async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Update mock for refresh
    const newUser = { ...mockUser, email: 'updated@example.com' };
    mockGetUserProfile.mockResolvedValue({ success: true, data: newUser });

    await act(async () => {
      await result.current.refreshSession();
    });

    expect(result.current.user?.email).toBe('updated@example.com');
  });
});

describe('useRole', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserProfile.mockResolvedValue({ success: true, data: adminUser });
  });

  it('should return isAllowed true when user has required role', async () => {
    const { result } = renderHook(() => useRole('admin'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(true);
    expect(result.current.user).toEqual(adminUser);
  });

  it('should return isAllowed false when user lacks role', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: mockUser });

    const { result } = renderHook(() => useRole('admin'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(false);
  });

  it('should accept array of roles', async () => {
    const { result } = renderHook(() => useRole(['admin', 'administrator']), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(true);
  });
});

describe('useRequireAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not redirect when authenticated', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: mockUser });

    const { result } = renderHook(() => useRequireAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should redirect when not authenticated', async () => {
    mockGetUserProfile.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'Not authenticated' },
    });

    const { result } = renderHook(() => useRequireAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(mockPush).toHaveBeenCalledWith('/auth/login');
  });

  it('should redirect to custom path', async () => {
    mockGetUserProfile.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'Not authenticated' },
    });

    const { result } = renderHook(() => useRequireAuth('/custom-login'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockPush).toHaveBeenCalledWith('/custom-login');
  });
});

describe('useRequireRole', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should allow access when user has required role', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: adminUser });

    const { result } = renderHook(() => useRequireRole('admin'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(true);
    expect(result.current.isAuthenticated).toBe(true);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should redirect to /unauthorized when user lacks required role', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: mockUser });

    const { result } = renderHook(() => useRequireRole('admin'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(false);
    expect(mockPush).toHaveBeenCalledWith('/unauthorized');
  });

  it('should redirect to /auth/login when not authenticated', async () => {
    mockGetUserProfile.mockResolvedValue({
      success: false,
      error: { type: 'UNAUTHORIZED', message: 'Not authenticated' },
    });

    const { result } = renderHook(() => useRequireRole('admin'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(mockPush).toHaveBeenCalledWith('/auth/login');
  });

  it('should use custom redirect paths', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: mockUser });

    const { result } = renderHook(
      () =>
        useRequireRole('admin', {
          loginRedirect: '/custom-login',
          unauthorizedRedirect: '/custom-forbidden',
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(false);
    expect(mockPush).toHaveBeenCalledWith('/custom-forbidden');
  });

  it('should accept array of roles', async () => {
    mockGetUserProfile.mockResolvedValue({ success: true, data: adminUser });

    const { result } = renderHook(() => useRequireRole(['admin', 'administrator']), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAllowed).toBe(true);
    expect(mockPush).not.toHaveBeenCalled();
  });
});
