import { describe, expect, it, type Mock } from 'vitest';

import type { UserProfile } from '@/types/auth';

import {
  assertFailure,
  assertSuccess,
  mockFetch,
  mockFetchError,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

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

describe('login', () => {
  setupAuthTests();

  it('should login successfully with valid credentials', async () => {
    const { getUserProfile } = await import('@/lib/actions/auth/profile');
    const { storeTokens } = await import('@/lib/actions/auth/utils');

    (getUserProfile as Mock).mockResolvedValue({
      success: true,
      data: mockProfile,
    });

    mockFetchResponse({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      token_type: 'Bearer',
      expires_in: 3600,
    });

    const { login } = await import('@/lib/actions/auth/login');
    const result = await login({
      email: 'test@example.com',
      password: 'password123',
    });

    assertSuccess(result);
    expect(result.data).toEqual(mockProfile);
    expect(storeTokens).toHaveBeenCalled();
    expect(mockFetch).toHaveBeenCalledWith(
      'http://api.test.com/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      }),
    );
  });

  it('should sanitize email before sending', async () => {
    const { getUserProfile } = await import('@/lib/actions/auth/profile');
    (getUserProfile as Mock).mockResolvedValue({
      success: true,
      data: mockProfile,
    });

    mockFetchResponse({
      access_token: 'token',
      refresh_token: 'refresh',
      token_type: 'Bearer',
      expires_in: 3600,
    });

    const { login } = await import('@/lib/actions/auth/login');
    await login({
      email: '  TEST@EXAMPLE.COM  ',
      password: 'password123',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
        }),
      }),
    );
  });

  it('should return error for invalid credentials', async () => {
    mockFetchResponse({ message: 'Invalid credentials' }, { status: 401, ok: false });

    const { login } = await import('@/lib/actions/auth/login');
    const result = await login({
      email: 'test@example.com',
      password: 'wrongpassword',
    });

    assertFailure(result);
    expect(result.error.type).toBe('INVALID_CREDENTIALS');
  });

  it('should return error when profile fetch fails', async () => {
    const { getUserProfile } = await import('@/lib/actions/auth/profile');
    (getUserProfile as Mock).mockResolvedValue({
      success: false,
      error: { type: 'TOKEN_INVALID', message: 'Token inválido' },
    });

    mockFetchResponse({
      access_token: 'invalid-token',
      refresh_token: 'refresh',
      token_type: 'Bearer',
      expires_in: 3600,
    });

    const { login } = await import('@/lib/actions/auth/login');
    const result = await login({
      email: 'test@example.com',
      password: 'password123',
    });

    assertFailure(result);
    expect(result.error.type).toBe('TOKEN_INVALID');
  });

  it('should return network error on fetch failure', async () => {
    mockFetchError(new Error('Network error'));

    const { login } = await import('@/lib/actions/auth/login');
    const result = await login({
      email: 'test@example.com',
      password: 'password123',
    });

    assertFailure(result);
    expect(result.error.type).toBe('NETWORK_ERROR');
  });
});
