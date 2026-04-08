/**
 * Input sanitization utilities for security
 * Prevents XSS and other injection attacks
 */

/**
 * Removes potentially dangerous HTML/script tags from a string
 * Note: React already escapes content, but this adds defense-in-depth
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';

  return (
    input
      .trim()
      // Remove null bytes
      .replace(/\0/g, '')
      // Remove HTML tags
      .replace(/<[^>]*>/g, '')
      // Remove javascript: protocol
      .replace(/javascript:/gi, '')
      // Remove data: protocol (except for safe image types)
      .replace(/data:(?!image\/(png|jpeg|jpg|gif|webp))/gi, '')
      // Remove event handlers
      .replace(/on\w+\s*=/gi, '')
      // Normalize whitespace
      .replace(/\s+/g, ' ')
  );
}

/**
 * Sanitizes and normalizes an email address
 */
export function sanitizeEmail(email: string): string {
  if (typeof email !== 'string') return '';

  return email.trim().toLowerCase().replace(/\s/g, '');
}

/**
 * Sanitizes a name field (allows letters, spaces, hyphens, apostrophes)
 */
export function sanitizeName(name: string): string {
  if (typeof name !== 'string') return '';

  return (
    name
      .trim()
      // Remove anything that's not a letter, space, hyphen, or apostrophe
      .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s\-']/g, '')
      // Normalize multiple spaces
      .replace(/\s+/g, ' ')
  );
}

/**
 * Sanitizes a numeric string (for OTP, codes, etc.)
 */
export function sanitizeNumeric(input: string): string {
  if (typeof input !== 'string') return '';

  return input.replace(/[^0-9]/g, '');
}

/**
 * Sanitizes an alphanumeric string (for tokens, IDs, etc.)
 */
export function sanitizeAlphanumeric(input: string): string {
  if (typeof input !== 'string') return '';

  return input.replace(/[^a-zA-Z0-9]/g, '');
}

/**
 * Type for sanitization options
 */
interface SanitizeOptions {
  /** Fields to treat as emails */
  emailFields?: string[];
  /** Fields to treat as names */
  nameFields?: string[];
  /** Fields to treat as numeric */
  numericFields?: string[];
  /** Fields to treat as alphanumeric */
  alphanumericFields?: string[];
  /** Fields to skip sanitization (e.g., passwords) */
  skipFields?: string[];
}

/**
 * Recursively sanitizes all string values in an object
 */
export function sanitizeObject<T extends Record<string, unknown>>(
  obj: T,
  options: SanitizeOptions = {},
): T {
  const {
    emailFields = ['email'],
    nameFields = ['name', 'firstName', 'lastName', 'fullName'],
    numericFields = ['code', 'otp', 'pin'],
    alphanumericFields = ['token'],
    skipFields = ['password', 'confirmPassword', 'currentPassword', 'newPassword'],
  } = options;

  const result = { ...obj };

  for (const key in result) {
    const value = result[key];

    if (skipFields.includes(key)) {
      continue;
    }

    if (typeof value === 'string') {
      if (emailFields.includes(key)) {
        (result as Record<string, unknown>)[key] = sanitizeEmail(value);
      } else if (nameFields.includes(key)) {
        (result as Record<string, unknown>)[key] = sanitizeName(value);
      } else if (numericFields.includes(key)) {
        (result as Record<string, unknown>)[key] = sanitizeNumeric(value);
      } else if (alphanumericFields.includes(key)) {
        (result as Record<string, unknown>)[key] = sanitizeAlphanumeric(value);
      } else {
        (result as Record<string, unknown>)[key] = sanitizeString(value);
      }
    } else if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      (result as Record<string, unknown>)[key] = sanitizeObject(
        value as Record<string, unknown>,
        options,
      );
    }
  }

  return result;
}

/**
 * File validation types
 */
export interface FileValidationOptions {
  /** Allowed MIME types */
  allowedTypes?: readonly string[];
  /** Maximum file size in bytes */
  maxSize?: number;
  /** Allowed file extensions */
  allowedExtensions?: readonly string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Common file type presets
 */
export const FILE_PRESETS = {
  images: {
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    maxSize: 5 * 1024 * 1024, // 5MB
  },
  documents: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    allowedExtensions: ['.pdf', '.doc', '.docx'],
    maxSize: 10 * 1024 * 1024, // 10MB
  },
  idDocuments: {
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
    maxSize: 5 * 1024 * 1024, // 5MB
  },
} as const;

/**
 * Validates a file against specified criteria
 */
export function validateFile(
  file: File,
  options: FileValidationOptions = FILE_PRESETS.images,
): FileValidationResult {
  const { allowedTypes, maxSize, allowedExtensions } = options;

  // Check file size
  if (maxSize && file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `El archivo excede el tamaño máximo permitido (${maxSizeMB}MB)`,
    };
  }

  // Check MIME type
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Tipo de archivo no permitido. Tipos aceptados: ${allowedTypes.join(', ')}`,
    };
  }

  // Check file extension
  if (allowedExtensions) {
    const fileName = file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some((ext) =>
      fileName.endsWith(ext.toLowerCase()),
    );

    if (!hasValidExtension) {
      return {
        valid: false,
        error: `Extensión de archivo no permitida. Extensiones aceptadas: ${allowedExtensions.join(', ')}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validates multiple files
 */
export function validateFiles(
  files: FileList | File[],
  options: FileValidationOptions = FILE_PRESETS.images,
): FileValidationResult {
  const fileArray = Array.from(files);

  for (const file of fileArray) {
    const result = validateFile(file, options);
    if (!result.valid) {
      return result;
    }
  }

  return { valid: true };
}

/**
 * Checks if a string contains potential SQL injection patterns
 * Note: This is defense-in-depth; always use parameterized queries
 */
export function containsSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|TRUNCATE)\b)/i,
    /(\b(UNION|JOIN)\b.*\b(SELECT)\b)/i,
    /(--|#|\/\*)/,
    /(\bOR\b\s+\d+\s*=\s*\d+)/i,
    /(\bAND\b\s+\d+\s*=\s*\d+)/i,
    /('\s*(OR|AND)\s+')/i,
  ];

  return sqlPatterns.some((pattern) => pattern.test(input));
}

/**
 * Checks if a string contains potential XSS patterns
 */
export function containsXSS(input: string): boolean {
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi,
  ];

  return xssPatterns.some((pattern) => pattern.test(input));
}
