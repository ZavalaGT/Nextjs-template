import { describe, expect, it } from 'vitest';

import {
  containsSQLInjection,
  containsXSS,
  FILE_PRESETS,
  sanitizeAlphanumeric,
  sanitizeEmail,
  sanitizeName,
  sanitizeNumeric,
  sanitizeObject,
  sanitizeString,
  validateFile,
  validateFiles,
} from '@/lib/sanitize';

describe('sanitize', () => {
  describe('sanitizeString', () => {
    it('should return empty string for non-string input', () => {
      expect(sanitizeString(null as unknown as string)).toBe('');
      expect(sanitizeString(undefined as unknown as string)).toBe('');
      expect(sanitizeString(123 as unknown as string)).toBe('');
    });

    it('should trim whitespace', () => {
      expect(sanitizeString('  hello  ')).toBe('hello');
    });

    it('should remove null bytes', () => {
      expect(sanitizeString('hello\0world')).toBe('helloworld');
    });

    it('should remove HTML tags', () => {
      expect(sanitizeString('<script>alert("xss")</script>')).toBe('alert("xss")');
      expect(sanitizeString('<div>content</div>')).toBe('content');
      expect(sanitizeString('<a href="test">link</a>')).toBe('link');
    });

    it('should remove javascript: protocol', () => {
      expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
      expect(sanitizeString('JAVASCRIPT:alert(1)')).toBe('alert(1)');
    });

    it('should remove dangerous data: protocol but keep safe images', () => {
      expect(sanitizeString('data:text/html,<script>alert(1)</script>')).toBe(
        'text/html,alert(1)',
      );
      // Safe image data URLs should be preserved
      expect(sanitizeString('data:image/png,base64content')).toBe(
        'data:image/png,base64content',
      );
    });

    it('should remove event handlers', () => {
      expect(sanitizeString('onclick=alert(1)')).toBe('alert(1)');
      expect(sanitizeString('onmouseover=evil()')).toBe('evil()');
      expect(sanitizeString('ONERROR=hack()')).toBe('hack()');
    });

    it('should normalize whitespace', () => {
      expect(sanitizeString('hello    world')).toBe('hello world');
      expect(sanitizeString('hello\n\nworld')).toBe('hello world');
    });
  });

  describe('sanitizeEmail', () => {
    it('should return empty string for non-string input', () => {
      expect(sanitizeEmail(null as unknown as string)).toBe('');
      expect(sanitizeEmail(undefined as unknown as string)).toBe('');
    });

    it('should trim and lowercase email', () => {
      expect(sanitizeEmail('  TEST@Example.COM  ')).toBe('test@example.com');
    });

    it('should remove spaces within email', () => {
      expect(sanitizeEmail('test @ example.com')).toBe('test@example.com');
    });
  });

  describe('sanitizeName', () => {
    it('should return empty string for non-string input', () => {
      expect(sanitizeName(null as unknown as string)).toBe('');
      expect(sanitizeName(undefined as unknown as string)).toBe('');
    });

    it('should allow letters and spaces', () => {
      expect(sanitizeName('John Doe')).toBe('John Doe');
    });

    it('should allow hyphens and apostrophes', () => {
      expect(sanitizeName("Mary-Jane O'Brien")).toBe("Mary-Jane O'Brien");
    });

    it('should allow accented characters', () => {
      expect(sanitizeName('José García')).toBe('José García');
      expect(sanitizeName('María Núñez')).toBe('María Núñez');
    });

    it('should remove numbers and special characters', () => {
      expect(sanitizeName('John123 Doe!')).toBe('John Doe');
      expect(sanitizeName('Test@#$User')).toBe('TestUser');
    });

    it('should normalize multiple spaces', () => {
      expect(sanitizeName('John    Doe')).toBe('John Doe');
    });
  });

  describe('sanitizeNumeric', () => {
    it('should return empty string for non-string input', () => {
      expect(sanitizeNumeric(null as unknown as string)).toBe('');
      expect(sanitizeNumeric(undefined as unknown as string)).toBe('');
    });

    it('should keep only digits', () => {
      expect(sanitizeNumeric('123456')).toBe('123456');
      expect(sanitizeNumeric('abc123def')).toBe('123');
      expect(sanitizeNumeric('12-34-56')).toBe('123456');
    });
  });

  describe('sanitizeAlphanumeric', () => {
    it('should return empty string for non-string input', () => {
      expect(sanitizeAlphanumeric(null as unknown as string)).toBe('');
      expect(sanitizeAlphanumeric(undefined as unknown as string)).toBe('');
    });

    it('should keep only alphanumeric characters', () => {
      expect(sanitizeAlphanumeric('abc123XYZ')).toBe('abc123XYZ');
      expect(sanitizeAlphanumeric('abc-123_xyz')).toBe('abc123xyz');
      expect(sanitizeAlphanumeric('test@#$%!')).toBe('test');
    });
  });

  describe('sanitizeObject', () => {
    it('should sanitize string values in object', () => {
      const input = {
        description: '<script>alert("xss")</script>Hello',
      };
      const result = sanitizeObject(input);
      expect(result.description).toBe('alert("xss")Hello');
    });

    it('should sanitize email fields', () => {
      const input = { email: '  USER@EXAMPLE.COM  ' };
      const result = sanitizeObject(input);
      expect(result.email).toBe('user@example.com');
    });

    it('should sanitize name fields', () => {
      const input = { name: 'John123 Doe!' };
      const result = sanitizeObject(input);
      expect(result.name).toBe('John Doe');
    });

    it('should sanitize firstName and lastName', () => {
      const input = {
        firstName: 'John123',
        lastName: 'Doe!@#',
      };
      const result = sanitizeObject(input);
      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Doe');
    });

    it('should sanitize numeric fields (code, otp, pin)', () => {
      const input = {
        code: 'abc123def',
        otp: '12-34-56',
        pin: '1234abc',
      };
      const result = sanitizeObject(input);
      expect(result.code).toBe('123');
      expect(result.otp).toBe('123456');
      expect(result.pin).toBe('1234');
    });

    it('should sanitize alphanumeric token fields', () => {
      const input = { token: 'abc-123_xyz!' };
      const result = sanitizeObject(input);
      expect(result.token).toBe('abc123xyz');
    });

    it('should skip password fields', () => {
      const input = {
        password: 'MyP@ssw0rd!<script>',
        confirmPassword: 'MyP@ssw0rd!<script>',
        currentPassword: 'OldP@ss!',
        newPassword: 'NewP@ss!',
      };
      const result = sanitizeObject(input);
      expect(result.password).toBe('MyP@ssw0rd!<script>');
      expect(result.confirmPassword).toBe('MyP@ssw0rd!<script>');
      expect(result.currentPassword).toBe('OldP@ss!');
      expect(result.newPassword).toBe('NewP@ss!');
    });

    it('should handle nested objects', () => {
      const input = {
        user: {
          email: '  TEST@EXAMPLE.COM  ',
          name: 'John123',
        },
      };
      const result = sanitizeObject(input);
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.name).toBe('John');
    });

    it('should handle custom options', () => {
      const input = {
        customEmail: '  CUSTOM@TEST.COM  ',
        customName: 'Test123!',
        customCode: 'abc456',
        customToken: 'tok-123!',
        sensitiveField: 'keep-as-is<script>',
      };
      const result = sanitizeObject(input, {
        emailFields: ['customEmail'],
        nameFields: ['customName'],
        numericFields: ['customCode'],
        alphanumericFields: ['customToken'],
        skipFields: ['sensitiveField'],
      });
      expect(result.customEmail).toBe('custom@test.com');
      expect(result.customName).toBe('Test');
      expect(result.customCode).toBe('456');
      expect(result.customToken).toBe('tok123');
      expect(result.sensitiveField).toBe('keep-as-is<script>');
    });

    it('should not modify non-string values', () => {
      const input = {
        count: 42,
        active: true,
        items: [1, 2, 3],
        data: null,
      };
      const result = sanitizeObject(input);
      expect(result.count).toBe(42);
      expect(result.active).toBe(true);
      expect(result.items).toEqual([1, 2, 3]);
      expect(result.data).toBe(null);
    });
  });

  describe('validateFile', () => {
    const createMockFile = (name: string, size: number, type: string): File => {
      return {
        name,
        size,
        type,
      } as File;
    };

    it('should validate valid image file', () => {
      const file = createMockFile('image.jpg', 1024 * 1024, 'image/jpeg');
      const result = validateFile(file, FILE_PRESETS.images);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject file exceeding max size', () => {
      const file = createMockFile('large.jpg', 10 * 1024 * 1024, 'image/jpeg');
      const result = validateFile(file, FILE_PRESETS.images);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('excede el tamaño máximo');
    });

    it('should reject invalid MIME type', () => {
      const file = createMockFile('file.exe', 1024, 'application/x-msdownload');
      const result = validateFile(file, FILE_PRESETS.images);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Tipo de archivo no permitido');
    });

    it('should reject invalid file extension', () => {
      const file = createMockFile('file.exe', 1024, 'image/jpeg');
      const result = validateFile(file, FILE_PRESETS.images);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Extensión de archivo no permitida');
    });

    it('should validate document files', () => {
      const pdf = createMockFile('document.pdf', 1024 * 1024, 'application/pdf');
      const result = validateFile(pdf, FILE_PRESETS.documents);
      expect(result.valid).toBe(true);
    });

    it('should validate ID documents', () => {
      const idDoc = createMockFile('id.jpg', 2 * 1024 * 1024, 'image/jpeg');
      const result = validateFile(idDoc, FILE_PRESETS.idDocuments);
      expect(result.valid).toBe(true);
    });

    it('should use default options (images) if not provided', () => {
      const file = createMockFile('image.png', 1024 * 1024, 'image/png');
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
  });

  describe('validateFiles', () => {
    const createMockFile = (name: string, size: number, type: string): File => {
      return {
        name,
        size,
        type,
      } as File;
    };

    it('should validate multiple valid files', () => {
      const files = [
        createMockFile('image1.jpg', 1024 * 1024, 'image/jpeg'),
        createMockFile('image2.png', 1024 * 1024, 'image/png'),
      ];
      const result = validateFiles(files, FILE_PRESETS.images);
      expect(result.valid).toBe(true);
    });

    it('should fail if any file is invalid', () => {
      const files = [
        createMockFile('image.jpg', 1024 * 1024, 'image/jpeg'),
        createMockFile('large.jpg', 10 * 1024 * 1024, 'image/jpeg'),
      ];
      const result = validateFiles(files, FILE_PRESETS.images);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('excede el tamaño máximo');
    });

    it('should work with FileList-like objects', () => {
      const fileList = [createMockFile('doc.pdf', 1024 * 1024, 'application/pdf')];
      const result = validateFiles(fileList, FILE_PRESETS.documents);
      expect(result.valid).toBe(true);
    });
  });

  describe('containsSQLInjection', () => {
    it('should detect SELECT statements', () => {
      expect(containsSQLInjection('SELECT * FROM users')).toBe(true);
      expect(containsSQLInjection('select id from users')).toBe(true);
    });

    it('should detect INSERT statements', () => {
      expect(containsSQLInjection("INSERT INTO users VALUES ('test')")).toBe(true);
    });

    it('should detect UPDATE statements', () => {
      expect(containsSQLInjection("UPDATE users SET name='test'")).toBe(true);
    });

    it('should detect DELETE statements', () => {
      expect(containsSQLInjection('DELETE FROM users')).toBe(true);
    });

    it('should detect DROP statements', () => {
      expect(containsSQLInjection('DROP TABLE users')).toBe(true);
    });

    it('should detect UNION SELECT', () => {
      expect(containsSQLInjection('1 UNION SELECT * FROM users')).toBe(true);
    });

    it('should detect SQL comments', () => {
      expect(containsSQLInjection('admin--')).toBe(true);
      expect(containsSQLInjection('admin#')).toBe(true);
      expect(containsSQLInjection('admin/*')).toBe(true);
    });

    it('should detect OR/AND injection patterns', () => {
      expect(containsSQLInjection("' OR 1=1")).toBe(true);
      expect(containsSQLInjection('OR 1=1')).toBe(true);
      expect(containsSQLInjection('AND 1=1')).toBe(true);
    });

    it('should not flag normal text', () => {
      expect(containsSQLInjection('Hello World')).toBe(false);
      expect(containsSQLInjection('user@example.com')).toBe(false);
      expect(containsSQLInjection('Regular text input')).toBe(false);
    });
  });

  describe('containsXSS', () => {
    it('should detect script tags', () => {
      expect(containsXSS('<script>alert("xss")</script>')).toBe(true);
      expect(containsXSS('<SCRIPT>alert("xss")</SCRIPT>')).toBe(true);
    });

    it('should detect javascript: protocol', () => {
      expect(containsXSS('javascript:alert(1)')).toBe(true);
      expect(containsXSS('JAVASCRIPT:alert(1)')).toBe(true);
    });

    it('should detect event handlers', () => {
      expect(containsXSS('onclick=alert(1)')).toBe(true);
      expect(containsXSS('onerror=evil()')).toBe(true);
      expect(containsXSS('ONMOUSEOVER=hack()')).toBe(true);
    });

    it('should detect iframe tags', () => {
      expect(containsXSS('<iframe src="evil.com">')).toBe(true);
    });

    it('should detect object tags', () => {
      expect(containsXSS('<object data="evil.swf">')).toBe(true);
    });

    it('should detect embed tags', () => {
      expect(containsXSS('<embed src="evil.swf">')).toBe(true);
    });

    it('should not flag normal text', () => {
      expect(containsXSS('Hello World')).toBe(false);
      expect(containsXSS('user@example.com')).toBe(false);
      expect(containsXSS('Regular text input')).toBe(false);
    });
  });

  describe('FILE_PRESETS', () => {
    it('should have correct image preset values', () => {
      expect(FILE_PRESETS.images.allowedTypes).toContain('image/jpeg');
      expect(FILE_PRESETS.images.allowedTypes).toContain('image/png');
      expect(FILE_PRESETS.images.maxSize).toBe(5 * 1024 * 1024);
    });

    it('should have correct document preset values', () => {
      expect(FILE_PRESETS.documents.allowedTypes).toContain('application/pdf');
      expect(FILE_PRESETS.documents.maxSize).toBe(10 * 1024 * 1024);
    });

    it('should have correct ID document preset values', () => {
      expect(FILE_PRESETS.idDocuments.allowedTypes).toContain('image/jpeg');
      expect(FILE_PRESETS.idDocuments.allowedTypes).toContain('application/pdf');
      expect(FILE_PRESETS.idDocuments.maxSize).toBe(5 * 1024 * 1024);
    });
  });
});
