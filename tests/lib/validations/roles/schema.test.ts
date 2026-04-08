import { describe, expect, it } from 'vitest';

import { roleFormSchema } from '@/lib/validations/roles/schema';

describe('roleFormSchema', () => {
  it('should accept valid form data', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      description: 'Administrador del sistema',
      permission_codes: ['perm-1', 'perm-2'],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Admin');
      expect(result.data.description).toBe('Administrador del sistema');
      expect(result.data.permission_codes).toEqual(['perm-1', 'perm-2']);
    }
  });

  it('should accept empty permission_codes array', () => {
    const result = roleFormSchema.safeParse({
      name: 'Viewer',
      description: 'Solo lectura',
      permission_codes: [],
    });

    expect(result.success).toBe(true);
  });

  it('should reject when name is missing', () => {
    const result = roleFormSchema.safeParse({
      description: 'Descripción válida',
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject when description is missing', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject when permission_codes is missing', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      description: 'Descripción válida',
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty name', () => {
    const result = roleFormSchema.safeParse({
      name: '',
      description: 'Descripción válida',
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject empty description', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      description: '',
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject name exceeding 100 characters', () => {
    const result = roleFormSchema.safeParse({
      name: 'a'.repeat(101),
      description: 'Descripción válida',
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject description exceeding 255 characters', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      description: 'd'.repeat(256),
      permission_codes: [],
    });

    expect(result.success).toBe(false);
  });

  it('should reject non-string items in permission_codes', () => {
    const result = roleFormSchema.safeParse({
      name: 'Admin',
      description: 'Descripción',
      permission_codes: [1, 2, 3],
    });

    expect(result.success).toBe(false);
  });
});
