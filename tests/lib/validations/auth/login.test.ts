import { describe, expect, it } from 'vitest';

import { loginSchema } from '@/lib/validations/auth';

describe('loginSchema', () => {
  it('should accept valid login data', () => {
    const validData = {
      email: 'test@example.com',
      password: 'anypassword',
    };

    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'invalid',
      password: 'password',
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
    });

    expect(result.success).toBe(false);
  });

  it('should reject missing fields', () => {
    expect(loginSchema.safeParse({}).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'test@example.com' }).success).toBe(false);
    expect(loginSchema.safeParse({ password: 'password' }).success).toBe(false);
  });
});
