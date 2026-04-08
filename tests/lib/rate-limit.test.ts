import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  checkRateLimit,
  createRateLimiter,
  getClientIP,
  getRateLimitHeaders,
  getRateLimitStatus,
  RATE_LIMIT_PRESETS,
  resetRateLimit,
} from '@/lib/rate-limit';

describe('rate-limit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('RATE_LIMIT_PRESETS', () => {
    it('should have correct login preset values', () => {
      expect(RATE_LIMIT_PRESETS.login.limit).toBe(5);
      expect(RATE_LIMIT_PRESETS.login.windowMs).toBe(10 * 60 * 1000);
    });

    it('should have correct register preset values', () => {
      expect(RATE_LIMIT_PRESETS.register.limit).toBe(3);
      expect(RATE_LIMIT_PRESETS.register.windowMs).toBe(10 * 60 * 1000);
    });

    it('should have correct forgotPassword preset values', () => {
      expect(RATE_LIMIT_PRESETS.forgotPassword.limit).toBe(3);
      expect(RATE_LIMIT_PRESETS.forgotPassword.windowMs).toBe(15 * 60 * 1000);
    });

    it('should have correct verifyCode preset values', () => {
      expect(RATE_LIMIT_PRESETS.verifyCode.limit).toBe(5);
      expect(RATE_LIMIT_PRESETS.verifyCode.windowMs).toBe(5 * 60 * 1000);
    });

    it('should have correct api preset values', () => {
      expect(RATE_LIMIT_PRESETS.api.limit).toBe(100);
      expect(RATE_LIMIT_PRESETS.api.windowMs).toBe(60 * 1000);
    });

    it('should have correct strict preset values', () => {
      expect(RATE_LIMIT_PRESETS.strict.limit).toBe(10);
      expect(RATE_LIMIT_PRESETS.strict.windowMs).toBe(5 * 60 * 1000);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow first request', () => {
      const result = checkRateLimit('test-ip:endpoint', { limit: 5, windowMs: 60000 });

      expect(result.success).toBe(true);
      expect(result.limit).toBe(5);
      expect(result.remaining).toBe(4);
    });

    it('should decrement remaining count on subsequent requests', () => {
      const identifier = 'test-ip-2:endpoint';
      const config = { limit: 5, windowMs: 60000 };

      const result1 = checkRateLimit(identifier, config);
      expect(result1.remaining).toBe(4);

      const result2 = checkRateLimit(identifier, config);
      expect(result2.remaining).toBe(3);

      const result3 = checkRateLimit(identifier, config);
      expect(result3.remaining).toBe(2);
    });

    it('should block requests after limit is reached', () => {
      const identifier = 'test-ip-3:endpoint';
      const config = { limit: 3, windowMs: 60000 };

      checkRateLimit(identifier, config); // 1
      checkRateLimit(identifier, config); // 2
      checkRateLimit(identifier, config); // 3

      const result = checkRateLimit(identifier, config); // 4 - blocked
      expect(result.success).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('should reset after window expires', () => {
      const identifier = 'test-ip-4:endpoint';
      const config = { limit: 2, windowMs: 60000 };

      checkRateLimit(identifier, config); // 1
      checkRateLimit(identifier, config); // 2

      const blockedResult = checkRateLimit(identifier, config);
      expect(blockedResult.success).toBe(false);

      // Advance time past the window
      vi.advanceTimersByTime(61000);

      const resetResult = checkRateLimit(identifier, config);
      expect(resetResult.success).toBe(true);
      expect(resetResult.remaining).toBe(1);
    });

    it('should use default api preset if no config provided', () => {
      const result = checkRateLimit('test-ip-5:api');

      expect(result.limit).toBe(RATE_LIMIT_PRESETS.api.limit);
    });

    it('should track different identifiers separately', () => {
      const config = { limit: 2, windowMs: 60000 };

      checkRateLimit('user1:endpoint', config);
      checkRateLimit('user1:endpoint', config);

      const user1Result = checkRateLimit('user1:endpoint', config);
      expect(user1Result.success).toBe(false);

      const user2Result = checkRateLimit('user2:endpoint', config);
      expect(user2Result.success).toBe(true);
      expect(user2Result.remaining).toBe(1);
    });
  });

  describe('getRateLimitHeaders', () => {
    it('should return correct headers for successful request', () => {
      const result = {
        success: true,
        limit: 100,
        remaining: 99,
        reset: Date.now() + 60000,
      };

      const headers = getRateLimitHeaders(result);

      expect(headers['X-RateLimit-Limit']).toBe('100');
      expect(headers['X-RateLimit-Remaining']).toBe('99');
      expect(headers['X-RateLimit-Reset']).toBeDefined();
      expect(headers['Retry-After']).toBeUndefined();
    });

    it('should include Retry-After header for rate-limited request', () => {
      const resetTime = Date.now() + 30000;
      const result = {
        success: false,
        limit: 5,
        remaining: 0,
        reset: resetTime,
      };

      const headers = getRateLimitHeaders(result);

      expect(headers['Retry-After']).toBeDefined();
      const retryAfter = parseInt(headers['Retry-After']!, 10);
      expect(retryAfter).toBeGreaterThan(0);
      expect(retryAfter).toBeLessThanOrEqual(30);
    });
  });

  describe('getClientIP', () => {
    it('should extract IP from x-forwarded-for header (Vercel)', () => {
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '192.168.1.1, 10.0.0.1' },
      });

      const ip = getClientIP(request);
      expect(ip).toBe('192.168.1.1');
    });

    it('should extract IP from cf-connecting-ip header (Cloudflare)', () => {
      const request = new Request('http://localhost', {
        headers: { 'cf-connecting-ip': '203.0.113.1' },
      });

      const ip = getClientIP(request);
      expect(ip).toBe('203.0.113.1');
    });

    it('should extract IP from x-real-ip header (nginx)', () => {
      const request = new Request('http://localhost', {
        headers: { 'x-real-ip': '10.0.0.5' },
      });

      const ip = getClientIP(request);
      expect(ip).toBe('10.0.0.5');
    });

    it('should prefer x-forwarded-for over other headers', () => {
      const request = new Request('http://localhost', {
        headers: {
          'x-forwarded-for': '192.168.1.1',
          'cf-connecting-ip': '203.0.113.1',
          'x-real-ip': '10.0.0.5',
        },
      });

      const ip = getClientIP(request);
      expect(ip).toBe('192.168.1.1');
    });

    it('should return unknown if no IP headers are present', () => {
      const request = new Request('http://localhost');

      const ip = getClientIP(request);
      expect(ip).toBe('unknown');
    });

    it('should handle empty x-forwarded-for', () => {
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '' },
      });

      const ip = getClientIP(request);
      expect(ip).toBe('unknown');
    });
  });

  describe('createRateLimiter', () => {
    it('should return null for allowed requests', () => {
      const limiter = createRateLimiter('test-endpoint', { limit: 5, windowMs: 60000 });
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '10.0.0.100' },
      });

      const response = limiter(request);
      expect(response).toBeNull();
    });

    it('should return 429 response for rate-limited requests', async () => {
      const limiter = createRateLimiter('test-endpoint-2', { limit: 1, windowMs: 60000 });
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '10.0.0.101' },
      });

      limiter(request); // First request - allowed
      const response = limiter(request); // Second request - blocked

      expect(response).not.toBeNull();
      expect(response?.status).toBe(429);

      const body = await response?.json();
      expect(body.error).toBe('Too many requests');
      expect(body.message).toContain('límite de intentos');
      expect(body.retryAfter).toBeDefined();
    });

    it('should include rate limit headers in response', async () => {
      const limiter = createRateLimiter('test-endpoint-3', { limit: 1, windowMs: 60000 });
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '10.0.0.102' },
      });

      limiter(request);
      const response = limiter(request);

      expect(response?.headers.get('X-RateLimit-Limit')).toBe('1');
      expect(response?.headers.get('X-RateLimit-Remaining')).toBe('0');
      expect(response?.headers.get('Retry-After')).toBeDefined();
    });

    it('should use default api preset if no config provided', () => {
      const limiter = createRateLimiter('test-endpoint-4');
      const request = new Request('http://localhost', {
        headers: { 'x-forwarded-for': '10.0.0.103' },
      });

      // Should allow many requests with api preset (100 limit)
      for (let i = 0; i < 50; i++) {
        const response = limiter(request);
        expect(response).toBeNull();
      }
    });
  });

  describe('resetRateLimit', () => {
    it('should reset rate limit for an identifier', () => {
      const identifier = 'test-ip-reset:endpoint';
      const config = { limit: 2, windowMs: 60000 };

      checkRateLimit(identifier, config);
      checkRateLimit(identifier, config);

      const blockedResult = checkRateLimit(identifier, config);
      expect(blockedResult.success).toBe(false);

      resetRateLimit(identifier);

      const resetResult = checkRateLimit(identifier, config);
      expect(resetResult.success).toBe(true);
      expect(resetResult.remaining).toBe(1);
    });
  });

  describe('cleanup (automatic expired entry removal)', () => {
    it('should clean up expired entries after cleanup interval fires', () => {
      const identifier = 'cleanup-test:endpoint';
      const config = { limit: 5, windowMs: 30000 };

      // Create an entry
      checkRateLimit(identifier, config);

      // Verify entry exists
      const status = getRateLimitStatus(identifier, config);
      expect(status.remaining).toBe(4);

      // Advance past the window so the entry expires
      vi.advanceTimersByTime(31000);

      // Advance to trigger the cleanup interval (60s from module load)
      vi.advanceTimersByTime(60000);

      // Entry should be cleaned up — getRateLimitStatus returns full limit
      const statusAfter = getRateLimitStatus(identifier, config);
      expect(statusAfter.remaining).toBe(5);
      expect(statusAfter.success).toBe(true);
    });
  });

  describe('getRateLimitStatus', () => {
    it('should return status without incrementing count', () => {
      const identifier = 'test-ip-status:endpoint';
      const config = { limit: 5, windowMs: 60000 };

      checkRateLimit(identifier, config); // count = 1

      const status1 = getRateLimitStatus(identifier, config);
      expect(status1.remaining).toBe(4);

      const status2 = getRateLimitStatus(identifier, config);
      expect(status2.remaining).toBe(4); // Should still be 4

      checkRateLimit(identifier, config); // count = 2

      const status3 = getRateLimitStatus(identifier, config);
      expect(status3.remaining).toBe(3);
    });

    it('should return full limit for new identifier', () => {
      const status = getRateLimitStatus('new-identifier', { limit: 10, windowMs: 60000 });

      expect(status.success).toBe(true);
      expect(status.remaining).toBe(10);
      expect(status.limit).toBe(10);
    });

    it('should correctly report success status', () => {
      const identifier = 'test-ip-status-2:endpoint';
      const config = { limit: 2, windowMs: 60000 };

      checkRateLimit(identifier, config);
      checkRateLimit(identifier, config);

      const status = getRateLimitStatus(identifier, config);
      expect(status.success).toBe(false); // Already at limit
    });

    it('should reset after window expires', () => {
      const identifier = 'test-ip-status-3:endpoint';
      const config = { limit: 1, windowMs: 60000 };

      checkRateLimit(identifier, config);

      const statusBlocked = getRateLimitStatus(identifier, config);
      expect(statusBlocked.success).toBe(false);

      vi.advanceTimersByTime(61000);

      const statusReset = getRateLimitStatus(identifier, config);
      expect(statusReset.success).toBe(true);
      expect(statusReset.remaining).toBe(1);
    });
  });
});
