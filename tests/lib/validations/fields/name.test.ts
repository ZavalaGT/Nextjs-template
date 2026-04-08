import { describe, expect, it } from 'vitest';

import { nameSchema } from '@/lib/validations/fields';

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
