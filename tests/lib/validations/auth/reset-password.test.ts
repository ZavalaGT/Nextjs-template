import { describe, expect, it } from 'vitest';

import { resetPasswordSchema } from '@/lib/validations/auth';

describe('resetPasswordSchema', () => {
  it('should accept valid reset password data', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'valid-reset-token',
      password: 'NewPassword1',
      confirmPassword: 'NewPassword1',
    });
    expect(result.success).toBe(true);
  });

  it('should reject when passwords do not match', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'valid-reset-token',
      password: 'NewPassword1',
      confirmPassword: 'DifferentPassword1',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const confirmError = result.error.issues.find((e) =>
        e.path.includes('confirmPassword'),
      );
      expect(confirmError?.message).toBe('Las contraseñas no coinciden');
    }
  });

  it('should reject empty token', () => {
    const result = resetPasswordSchema.safeParse({
      token: '',
      password: 'NewPassword1',
      confirmPassword: 'NewPassword1',
    });
    expect(result.success).toBe(false);
  });

  it('should reject weak password', () => {
    const result = resetPasswordSchema.safeParse({
      token: 'valid-token',
      password: 'weak',
      confirmPassword: 'weak',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing fields', () => {
    expect(resetPasswordSchema.safeParse({}).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ token: 'token' }).success).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token: 'token', password: 'Password1' }).success,
    ).toBe(false);
  });
});
