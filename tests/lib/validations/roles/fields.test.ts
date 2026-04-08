import { describe, expect, it } from 'vitest';

import {
  permissionIdsSchema,
  roleDescriptionSchema,
  roleNameSchema,
} from '@/lib/validations/roles/fields';

describe('roleNameSchema', () => {
  it('should accept valid role names', () => {
    const validNames = ['Admin', 'Editor', 'Moderador', 'Super Administrador'];

    validNames.forEach((name) => {
      const result = roleNameSchema.safeParse(name);
      expect(result.success).toBe(true);
    });
  });

  it('should accept a name with exactly 1 character', () => {
    const result = roleNameSchema.safeParse('A');
    expect(result.success).toBe(true);
  });

  it('should accept a name with exactly 100 characters', () => {
    const result = roleNameSchema.safeParse('a'.repeat(100));
    expect(result.success).toBe(true);
  });

  it('should reject an empty string', () => {
    const result = roleNameSchema.safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('El nombre es requerido');
    }
  });

  it('should reject a name exceeding 100 characters', () => {
    const result = roleNameSchema.safeParse('a'.repeat(101));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Máximo 100 caracteres');
    }
  });
});

describe('roleDescriptionSchema', () => {
  it('should accept valid descriptions', () => {
    const validDescriptions = [
      'Administrador del sistema',
      'Puede editar contenido',
      'Rol con permisos limitados de lectura',
    ];

    validDescriptions.forEach((desc) => {
      const result = roleDescriptionSchema.safeParse(desc);
      expect(result.success).toBe(true);
    });
  });

  it('should accept a description with exactly 1 character', () => {
    const result = roleDescriptionSchema.safeParse('X');
    expect(result.success).toBe(true);
  });

  it('should accept a description with exactly 255 characters', () => {
    const result = roleDescriptionSchema.safeParse('d'.repeat(255));
    expect(result.success).toBe(true);
  });

  it('should reject an empty string', () => {
    const result = roleDescriptionSchema.safeParse('');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('La descripción es requerida');
    }
  });

  it('should reject a description exceeding 255 characters', () => {
    const result = roleDescriptionSchema.safeParse('d'.repeat(256));
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Máximo 255 caracteres');
    }
  });
});

describe('permissionIdsSchema', () => {
  it('should accept an array of strings', () => {
    const result = permissionIdsSchema.safeParse(['perm-1', 'perm-2', 'perm-3']);
    expect(result.success).toBe(true);
  });

  it('should accept an empty array', () => {
    const result = permissionIdsSchema.safeParse([]);
    expect(result.success).toBe(true);
  });

  it('should accept a single-element array', () => {
    const result = permissionIdsSchema.safeParse(['only-one']);
    expect(result.success).toBe(true);
  });

  it('should reject non-array values', () => {
    const result = permissionIdsSchema.safeParse('not-an-array');
    expect(result.success).toBe(false);
  });

  it('should reject arrays containing non-string elements', () => {
    const result = permissionIdsSchema.safeParse([1, 2, 3]);
    expect(result.success).toBe(false);
  });
});
