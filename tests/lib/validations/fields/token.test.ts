import { describe, expect, it } from 'vitest';

import { tokenSchema } from '@/lib/validations/fields';

describe('tokenSchema', () => {
  it('should accept valid tokens', () => {
    const validTokens = [
      'abc123',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
      'reset-token-12345',
      'a',
    ];

    validTokens.forEach((token) => {
      const result = tokenSchema.safeParse(token);
      expect(result.success).toBe(true);
    });
  });

  it('should reject empty string', () => {
    const result = tokenSchema.safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Token inválido');
    }
  });
});
