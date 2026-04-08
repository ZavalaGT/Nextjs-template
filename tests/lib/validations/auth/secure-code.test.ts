import { describe, expect, it } from 'vitest';

import { secureCodeSchema } from '@/lib/validations/auth';

describe('secureCodeSchema', () => {
  it('should accept valid 6-digit code', () => {
    const result = secureCodeSchema.safeParse({
      code: '123456',
    });
    expect(result.success).toBe(true);
  });

  it('should reject code with less than 6 digits', () => {
    const result = secureCodeSchema.safeParse({
      code: '12345',
    });
    expect(result.success).toBe(false);
  });

  it('should reject code with more than 6 digits', () => {
    const result = secureCodeSchema.safeParse({
      code: '1234567',
    });
    expect(result.success).toBe(false);
  });

  it('should reject code with non-numeric characters', () => {
    const result = secureCodeSchema.safeParse({
      code: '12345a',
    });
    expect(result.success).toBe(false);
  });

  it('should reject empty code', () => {
    const result = secureCodeSchema.safeParse({
      code: '',
    });
    expect(result.success).toBe(false);
  });

  it('should reject missing code', () => {
    const result = secureCodeSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
