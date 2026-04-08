import { describe, expect, it } from 'vitest';

import { codeSchema } from '@/lib/validations/fields';

describe('codeSchema', () => {
  it('should accept valid 6-digit codes', () => {
    const validCodes = ['123456', '000000', '999999', '012345'];

    validCodes.forEach((code) => {
      const result = codeSchema.safeParse(code);
      expect(result.success).toBe(true);
    });
  });

  it('should reject codes with less than 6 digits', () => {
    const result = codeSchema.safeParse('12345');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('6 dígitos');
    }
  });

  it('should reject codes with more than 6 digits', () => {
    const result = codeSchema.safeParse('1234567');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('6 dígitos');
    }
  });

  it('should reject codes with non-numeric characters', () => {
    const invalidCodes = ['12345a', 'abcdef', '12-456', '12 456'];

    invalidCodes.forEach((code) => {
      const result = codeSchema.safeParse(code);
      expect(result.success).toBe(false);
    });
  });

  it('should return correct error message for non-numeric', () => {
    const result = codeSchema.safeParse('abcdef');
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message).join(' ');
      expect(messages).toContain('solo debe contener números');
    }
  });

  it('should reject empty string', () => {
    const result = codeSchema.safeParse('');
    expect(result.success).toBe(false);
  });
});
