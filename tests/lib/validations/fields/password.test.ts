import { describe, expect, it } from 'vitest';

import {
  confirmPasswordSchema,
  passwordRequiredSchema,
  passwordSchema,
} from '@/lib/validations/fields';

describe('passwordSchema', () => {
  it('should accept valid passwords', () => {
    const validPasswords = ['Password1', 'MyStr0ngPass', 'Test1234', 'Abcdefg1'];

    validPasswords.forEach((password) => {
      const result = passwordSchema.safeParse(password);
      expect(result.success).toBe(true);
    });
  });

  it('should reject passwords without uppercase', () => {
    const result = passwordSchema.safeParse('password1');
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message).join(' ');
      expect(messages).toContain('mayúscula');
    }
  });

  it('should reject passwords without lowercase', () => {
    const result = passwordSchema.safeParse('PASSWORD1');
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message).join(' ');
      expect(messages).toContain('minúscula');
    }
  });

  it('should reject passwords without numbers', () => {
    const result = passwordSchema.safeParse('Password');
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message).join(' ');
      expect(messages).toContain('número');
    }
  });

  it('should reject passwords shorter than 8 characters', () => {
    const result = passwordSchema.safeParse('Pass1');
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message).join(' ');
      expect(messages).toContain('8 caracteres');
    }
  });
});

describe('passwordRequiredSchema', () => {
  it('should accept any non-empty string', () => {
    const result = passwordRequiredSchema.safeParse('anypassword');
    expect(result.success).toBe(true);
  });

  it('should reject empty string', () => {
    const result = passwordRequiredSchema.safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('La contraseña es requerida');
    }
  });
});

describe('confirmPasswordSchema', () => {
  it('should accept any non-empty string', () => {
    const result = confirmPasswordSchema.safeParse('password');
    expect(result.success).toBe(true);
  });

  it('should reject empty string', () => {
    const result = confirmPasswordSchema.safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Confirma tu contraseña');
    }
  });
});
