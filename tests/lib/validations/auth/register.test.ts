import { describe, expect, it } from 'vitest';

import { registerSchema } from '@/lib/validations/auth';

describe('registerSchema', () => {
  it('should accept valid registration data', () => {
    const validData = {
      email: 'test@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
      name: 'John Doe',
    };

    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept registration without name (optional)', () => {
    const validData = {
      email: 'test@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
    };

    const result = registerSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject when passwords do not match', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'Password1',
      confirmPassword: 'DifferentPassword1',
      name: 'John',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const confirmError = result.error.issues.find((e) =>
        e.path.includes('confirmPassword'),
      );
      expect(confirmError?.message).toBe('Las contraseñas no coinciden');
    }
  });

  it('should reject weak passwords', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'weak',
      confirmPassword: 'weak',
    });

    expect(result.success).toBe(false);
  });

  it('should reject invalid email', () => {
    const result = registerSchema.safeParse({
      email: 'invalid-email',
      password: 'Password1',
      confirmPassword: 'Password1',
    });

    expect(result.success).toBe(false);
  });
});
