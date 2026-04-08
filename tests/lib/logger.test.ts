import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('logger', () => {
  let consoleDebugSpy: ReturnType<typeof vi.spyOn>;
  let consoleInfoSpy: ReturnType<typeof vi.spyOn>;
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleDebugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
    consoleInfoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  describe('development mode', () => {
    beforeEach(async () => {
      vi.resetModules();
      vi.stubEnv('NODE_ENV', 'development');
    });

    it('should log debug messages in development', async () => {
      const { logger } = await import('@/lib/logger');
      logger.debug('Debug message');

      expect(consoleDebugSpy).toHaveBeenCalledWith('[DEBUG] Debug message');
    });

    it('should log debug messages with context in development', async () => {
      const { logger } = await import('@/lib/logger');
      logger.debug('Debug message', { userId: 123 });

      expect(consoleDebugSpy).toHaveBeenCalledWith(
        '[DEBUG] Debug message\n' + JSON.stringify({ userId: 123 }, null, 2),
      );
    });

    it('should log info messages in development', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('Info message');

      expect(consoleInfoSpy).toHaveBeenCalledWith('[INFO] Info message');
    });

    it('should log info messages with context', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('User logged in', { userId: 'user-123' });

      expect(consoleInfoSpy).toHaveBeenCalledWith(
        '[INFO] User logged in\n' + JSON.stringify({ userId: 'user-123' }, null, 2),
      );
    });

    it('should log warn messages in development', async () => {
      const { logger } = await import('@/lib/logger');
      logger.warn('Warning message');

      expect(consoleWarnSpy).toHaveBeenCalledWith('[WARN] Warning message');
    });

    it('should log warn messages with context', async () => {
      const { logger } = await import('@/lib/logger');
      logger.warn('Rate limit approaching', { remaining: 5 });

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '[WARN] Rate limit approaching\n' + JSON.stringify({ remaining: 5 }, null, 2),
      );
    });

    it('should log error messages in development', async () => {
      const { logger } = await import('@/lib/logger');
      logger.error('Error message');

      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error message\n{}');
    });

    it('should log error messages with Error object in development', async () => {
      const { logger } = await import('@/lib/logger');
      const error = new Error('Something went wrong');
      logger.error('An error occurred', error);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const call = consoleErrorSpy.mock.calls[0]?.[0] as string;
      expect(call).toContain('[ERROR] An error occurred');
      expect(call).toContain('errorName');
      expect(call).toContain('errorMessage');
      expect(call).toContain('Something went wrong');
      expect(call).toContain('stack'); // stack is included in development
    });

    it('should log error messages with non-Error object', async () => {
      const { logger } = await import('@/lib/logger');
      const errorData = { code: 500, message: 'Server error' };
      logger.error('An error occurred', errorData);

      expect(consoleErrorSpy).toHaveBeenCalled();
      const call = consoleErrorSpy.mock.calls[0]?.[0] as string;
      expect(call).toContain('[ERROR] An error occurred');
      expect(call).toContain('"error"');
    });

    it('should log error with additional context', async () => {
      const { logger } = await import('@/lib/logger');
      const error = new Error('DB connection failed');
      logger.error('Database error', error, { database: 'users', operation: 'insert' });

      expect(consoleErrorSpy).toHaveBeenCalled();
      const call = consoleErrorSpy.mock.calls[0]?.[0] as string;
      expect(call).toContain('database');
      expect(call).toContain('operation');
    });
  });

  describe('production mode', () => {
    beforeEach(async () => {
      vi.resetModules();
      vi.stubEnv('NODE_ENV', 'production');
    });

    it('should NOT log debug messages in production', async () => {
      const { logger } = await import('@/lib/logger');
      logger.debug('Debug message');

      expect(consoleDebugSpy).not.toHaveBeenCalled();
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('should log info messages as JSON in production', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('Info message');

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.level).toBe('info');
      expect(parsed.message).toBe('Info message');
      expect(parsed.timestamp).toBeDefined();
    });

    it('should log warn messages as JSON in production', async () => {
      const { logger } = await import('@/lib/logger');
      logger.warn('Warning message', { details: 'some details' });

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.level).toBe('warn');
      expect(parsed.message).toBe('Warning message');
      expect(parsed.context?.details).toBe('some details');
    });

    it('should log error messages as JSON in production', async () => {
      const { logger } = await import('@/lib/logger');
      logger.error('Error message');

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.level).toBe('error');
      expect(parsed.message).toBe('Error message');
    });

    it('should NOT include stack trace in production error logs', async () => {
      const { logger } = await import('@/lib/logger');
      const error = new Error('Sensitive error');
      logger.error('An error occurred', error);

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.context?.stack).toBeUndefined();
      expect(parsed.context?.errorName).toBe('Error');
      expect(parsed.context?.errorMessage).toBe('Sensitive error');
    });
  });

  describe('audit logging', () => {
    beforeEach(async () => {
      vi.resetModules();
      vi.stubEnv('NODE_ENV', 'development');
    });

    it('should always log audit messages as JSON', async () => {
      const { logger } = await import('@/lib/logger');
      logger.audit('USER_LOGIN', { userId: 'user-123', ip: '192.168.1.1' });

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('[AUDIT] USER_LOGIN');
      expect(parsed.context?.audit).toBe(true);
      expect(parsed.context?.userId).toBe('user-123');
      expect(parsed.context?.ip).toBe('192.168.1.1');
    });

    it('should include server flag in audit logs', async () => {
      const { logger } = await import('@/lib/logger');
      logger.audit('PAYMENT_PROCESSED', { amount: 100 });

      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.context?.server).toBeDefined();
    });

    it('should log audit in production', async () => {
      vi.resetModules();
      vi.stubEnv('NODE_ENV', 'production');
      const { logger } = await import('@/lib/logger');
      logger.audit('SECURITY_EVENT', { event: 'brute_force_detected' });

      expect(consoleLogSpy).toHaveBeenCalled();
      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.message).toBe('[AUDIT] SECURITY_EVENT');
      expect(parsed.context?.audit).toBe(true);
    });
  });

  describe('log entry structure', () => {
    beforeEach(async () => {
      vi.resetModules();
      vi.stubEnv('NODE_ENV', 'production');
    });

    it('should include timestamp in ISO format', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('Test message');

      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('should include level in log entry', async () => {
      const { logger } = await import('@/lib/logger');
      logger.warn('Test warning');

      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.level).toBe('warn');
    });

    it('should include context when provided', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('Test message', { key1: 'value1', key2: 42 });

      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.context).toEqual({ key1: 'value1', key2: 42 });
    });

    it('should handle undefined context', async () => {
      const { logger } = await import('@/lib/logger');
      logger.info('Test message');

      const call = consoleLogSpy.mock.calls[0]?.[0] as string;
      const parsed = JSON.parse(call);
      expect(parsed.context).toBeUndefined();
    });
  });
});
