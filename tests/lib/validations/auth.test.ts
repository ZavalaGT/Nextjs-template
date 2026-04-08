import { describe, expect, it } from 'vitest';

import { loginSchema, registerSchema } from '@/lib/validations/auth';
import {
  confirmPasswordSchema,
  emailSchema,
  nameSchema,
  passwordRequiredSchema,
  passwordSchema,
} from '@/lib/validations/fields';

describe('Validation Schemas', () => {
  describe('emailSchema', () => {
    it('should accept valid emails', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.org',
        'user+tag@domain.co.uk',
        'valid_email123@test.io',
      ];

      validEmails.forEach((email) => {
        const result = emailSchema.safeParse(email);
        expect(result.success).toBe(true);
      });
    });

    it('should reject invalid emails', () => {
      const invalidEmails = [
        'invalid',
        'missing@',
        '@nodomain.com',
        'spaces in@email.com',
        '',
      ];

      invalidEmails.forEach((email) => {
        const result = emailSchema.safeParse(email);
        expect(result.success).toBe(false);
      });
    });

    it('should return correct error message', () => {
      const result = emailSchema.safeParse('invalid');
      expect(result.success).toBe(false);
      if (!result.success) {
        // Zod v4 uses issues array
        expect(result.error.issues[0]?.message).toBe('Correo electrónico inválido');
      }
    });
  });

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

  describe('nameSchema', () => {
    it('should accept valid names', () => {
      const validNames = ['John', 'María', 'John Doe', undefined];

      validNames.forEach((name) => {
        const result = nameSchema.safeParse(name);
        expect(result.success).toBe(true);
      });
    });

    it('should reject names shorter than 2 characters', () => {
      const result = nameSchema.safeParse('J');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('2 caracteres');
      }
    });

    it('should allow empty/undefined (optional field)', () => {
      expect(nameSchema.safeParse(undefined).success).toBe(true);
    });
  });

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
});
