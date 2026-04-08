import { describe, expect, it } from 'vitest';

import { changePasswordSchema } from '@/lib/validations/auth';

describe('changePasswordSchema', () => {
  it('should accept valid change password data', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword1',
      confirmPassword: 'NewPassword1',
    });
    expect(result.success).toBe(true);
  });

  it('should reject when new passwords do not match', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword1',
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

  it('should reject when new password is same as current', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'SamePassword1',
      newPassword: 'SamePassword1',
      confirmPassword: 'SamePassword1',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const newPasswordError = result.error.issues.find((e) =>
        e.path.includes('newPassword'),
      );
      expect(newPasswordError?.message).toBe(
        'La nueva contraseña debe ser diferente a la actual',
      );
    }
  });

  it('should reject empty current password', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: '',
      newPassword: 'NewPassword1',
      confirmPassword: 'NewPassword1',
    });
    expect(result.success).toBe(false);
  });

  it('should reject weak new password', () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword1',
      newPassword: 'weak',
      confirmPassword: 'weak',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing fields', () => {
    expect(changePasswordSchema.safeParse({}).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'old' }).success).toBe(
      false,
    );
  });
});
