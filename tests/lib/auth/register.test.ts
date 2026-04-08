import { describe, expect, it, type Mock } from 'vitest';

import {
  assertFailure,
  assertSuccess,
  mockFetch,
  mockFetchError,
  mockFetchResponse,
  setupAuthTests,
} from './setup';

describe('register', () => {
  setupAuthTests();

  it('should register successfully with valid data', async () => {
    const { getUserFromToken } = await import('@/lib/actions/auth/jwt');
    const { storeTokens } = await import('@/lib/actions/auth/utils');

    (getUserFromToken as Mock).mockReturnValue({
      id: 'user-456',
      email: 'new@example.com',
      name: 'New User',
    });

    mockFetchResponse({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      expire_time: 3600,
    });

    const { register } = await import('@/lib/actions/auth/register');
    const result = await register({
      email: 'new@example.com',
      password: 'securepassword123',
      confirmPassword: 'securepassword123',
      name: 'New User',
    });

    assertSuccess(result);
    expect(result.data.email).toBe('new@example.com');
    expect(storeTokens).toHaveBeenCalled();
  });

  it('should sanitize email and name before sending', async () => {
    const { getUserFromToken } = await import('@/lib/actions/auth/jwt');
    (getUserFromToken as Mock).mockReturnValue({ id: 'user-456' });

    mockFetchResponse({
      access_token: 'token',
      refresh_token: 'refresh',
      expire_time: 3600,
    });

    const { register } = await import('@/lib/actions/auth/register');
    await register({
      email: '  NEW@EXAMPLE.COM  ',
      password: 'password123',
      confirmPassword: 'password123',
      name: 'New123 User!',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        body: JSON.stringify({
          email: 'new@example.com',
          password: 'password123',
          name: 'New User',
        }),
      }),
    );
  });

  it('should return error for duplicate email', async () => {
    mockFetchResponse({ message: 'Email already exists' }, { status: 400, ok: false });

    const { register } = await import('@/lib/actions/auth/register');
    const result = await register({
      email: 'existing@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    assertFailure(result);
    expect(result.error.type).toBe('VALIDATION_ERROR');
  });

  it('should return network error on fetch failure', async () => {
    mockFetchError(new Error('Network error'));

    const { register } = await import('@/lib/actions/auth/register');
    const result = await register({
      email: 'new@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    assertFailure(result);
    expect(result.error.type).toBe('NETWORK_ERROR');
  });

  it('should return TOKEN_INVALID when getUserFromToken returns null after register', async () => {
    const { getUserFromToken } = await import('@/lib/actions/auth/jwt');
    (getUserFromToken as Mock).mockReturnValue(null);

    mockFetchResponse({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      expire_time: 3600,
    });

    const { register } = await import('@/lib/actions/auth/register');
    const result = await register({
      email: 'new@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    });

    assertFailure(result);
    expect(result.error.type).toBe('TOKEN_INVALID');
  });
});
