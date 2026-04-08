import { describe, expect, it } from 'vitest';

import { emailSchema } from '@/lib/validations/fields';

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
      expect(result.error.issues[0]?.message).toBe('Correo electrónico inválido');
    }
  });
});
