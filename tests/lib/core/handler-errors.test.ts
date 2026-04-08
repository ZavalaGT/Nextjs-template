import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the logger before importing handlerError
vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    audit: vi.fn(),
  },
}));

import handlerError from '@/lib/core/error/handlerErrors';
import { logger } from '@/lib/logger';

describe('handlerErrors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ECONNREFUSED errors', () => {
    it('should handle connection refused errors', () => {
      const error = {
        cause: { code: 'ECONNREFUSED' },
        code: 503,
        status_code: 503,
      };

      const result = handlerError(error);

      expect(result.code).toBe(503);
      expect(result.status_code).toBe(503);
      expect(result.error_code).toBe(500);
      expect(result.messages).toBe('Server Internal Error');
      expect(result.data).toBeNull();
    });

    it('should use default 500 codes for ECONNREFUSED without codes', () => {
      const error = {
        cause: { code: 'ECONNREFUSED' },
      };

      const result = handlerError(error);

      expect(result.code).toBe(500);
      expect(result.status_code).toBe(500);
      expect(result.error_code).toBe(500);
    });

    it('should log connection refused error', () => {
      const error = {
        cause: { code: 'ECONNREFUSED' },
      };

      handlerError(error);

      expect(logger.error).toHaveBeenCalledTimes(2);
      expect(logger.error).toHaveBeenCalledWith('Backend server connection refused');
    });
  });

  describe('API errors with error_code', () => {
    it('should handle errors with error_code', () => {
      const error = {
        error_code: 4001,
        code: 400,
        status_code: 400,
        message: 'Invalid request',
        error_type: 'VALIDATION_ERROR',
      };

      const result = handlerError(error);

      expect(result.code).toBe(400);
      expect(result.status_code).toBe(400);
      expect(result.error_code).toBe(4001);
      expect(result.error_type).toBe('VALIDATION_ERROR');
      expect(result.messages).toBe('Invalid request');
      expect(result.data).toBeNull();
    });

    it('should use default values for API error without all fields', () => {
      const error = {
        error_code: 4002,
      };

      const result = handlerError(error);

      expect(result.code).toBe(4000);
      expect(result.status_code).toBe(4000);
      expect(result.error_code).toBe(4002);
      expect(result.error_type).toBe('Other');
      expect(result.messages).toBe('Ups, Un error');
    });

    it('should prefer message over messages for error_type', () => {
      const error = {
        error_code: 4003,
        message: 'Main message',
        messages: 'Secondary message',
      };

      const result = handlerError(error);

      expect(result.error_type).toBe('Main message');
      expect(result.messages).toBe('Main message');
    });

    it('should use messages if message is not provided', () => {
      const error = {
        error_code: 4004,
        messages: 'Only messages field',
      };

      const result = handlerError(error);

      expect(result.error_type).toBe('Only messages field');
      expect(result.messages).toBe('Only messages field');
    });
  });

  describe('errors with message/messages', () => {
    it('should handle errors with message field', () => {
      const error = {
        message: 'Something went wrong',
        code: 410,
      };

      const result = handlerError(error);

      expect(result.code).toBe(410);
      expect(result.status_code).toBe(410);
      expect(result.error_code).toBe(410);
      expect(result.messages).toBe('Something went wrong');
      expect(result.data).toBeNull();
    });

    it('should handle errors with messages field', () => {
      const error = {
        messages: 'Error message from messages field',
      };

      const result = handlerError(error);

      expect(result.messages).toBe('Error message from messages field');
    });

    it('should use default 410 codes for message errors without codes', () => {
      const error = {
        message: 'Just a message',
      };

      const result = handlerError(error);

      expect(result.code).toBe(410);
      expect(result.status_code).toBe(410);
      expect(result.error_code).toBe(410);
    });

    it('should set error_type from message', () => {
      const error = {
        message: 'Type from message',
      };

      const result = handlerError(error);

      expect(result.error_type).toBe('Type from message');
    });
  });

  describe('unknown/fallback errors', () => {
    it('should handle empty error object', () => {
      const error = {};

      const result = handlerError(error);

      expect(result.code).toBe(0);
      expect(result.status_code).toBe(0);
      expect(result.error_code).toBe(0);
      expect(result.error_type).toBe('Other');
      expect(result.messages).toBe('Ocurrió un error');
      expect(result.data).toBeNull();
    });

    it('should handle null error', () => {
      const result = handlerError(null);

      expect(result.code).toBe(0);
      expect(result.messages).toBe('Ocurrió un error');
    });

    it('should handle undefined error', () => {
      const result = handlerError(undefined);

      expect(result.code).toBe(0);
      expect(result.messages).toBe('Ocurrió un error');
    });

    it('should handle string error', () => {
      const result = handlerError('string error');

      expect(result.code).toBe(0);
      expect(result.messages).toBe('Ocurrió un error');
    });

    it('should use provided code values when available', () => {
      const error = {
        code: 999,
        status_code: 888,
        error_code: 777,
        error_type: 'CUSTOM_TYPE',
      };

      const result = handlerError(error);

      expect(result.code).toBe(999);
      expect(result.status_code).toBe(888);
      expect(result.error_code).toBe(777);
      expect(result.error_type).toBe('CUSTOM_TYPE');
    });
  });

  describe('Error object handling', () => {
    it('should handle native Error objects', () => {
      const error = new Error('Native error message');

      const result = handlerError(error);

      expect(result.messages).toBe('Native error message');
    });

    it('should log Error objects correctly', () => {
      const error = new Error('Test error');

      handlerError(error);

      expect(logger.error).toHaveBeenCalledWith(
        'Error caught by handler',
        error,
        expect.any(Object),
      );
    });

    it('should log non-Error objects without Error parameter', () => {
      const error = { code: 400, message: 'Not an Error instance' };

      handlerError(error);

      expect(logger.error).toHaveBeenCalledWith(
        'Error caught by handler',
        undefined,
        expect.objectContaining({ errorInput: error }),
      );
    });
  });

  describe('priority handling', () => {
    it('should prioritize ECONNREFUSED over error_code', () => {
      const error = {
        cause: { code: 'ECONNREFUSED' },
        error_code: 4001,
        message: 'Some message',
      };

      const result = handlerError(error);

      expect(result.messages).toBe('Server Internal Error');
    });

    it('should prioritize error_code over message/messages', () => {
      const error = {
        error_code: 4001,
        message: 'Some message',
      };

      const result = handlerError(error);

      expect(result.error_code).toBe(4001);
      expect(result.messages).toBe('Some message');
    });
  });
});
