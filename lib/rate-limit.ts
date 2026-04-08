/**
 * Simple in-memory rate limiter
 *
 * Note: This works for single-instance deployments.
 * For serverless (Vercel), use infrastructure-level rate limiting
 * or upgrade to Redis-based solution (@upstash/ratelimit).
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitConfig {
  /** Maximum requests allowed in the window */
  limit: number;
  /** Time window in seconds */
  windowMs: number;
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * In-memory store for rate limiting
 * Automatically cleans up expired entries
 */
class RateLimitStore {
  private store = new Map<string, RateLimitEntry>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Clean up expired entries every minute
    if (typeof setInterval !== 'undefined') {
      this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
    }
  }

  get(key: string): RateLimitEntry | undefined {
    return this.store.get(key);
  }

  set(key: string, entry: RateLimitEntry): void {
    this.store.set(key, entry);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  private cleanup(): void {
    const now = Date.now();
    const entries = Array.from(this.store.entries());
    for (const [key, entry] of entries) {
      if (entry.resetTime < now) {
        this.store.delete(key);
      }
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.store.clear();
  }
}

// Singleton store instance
const store = new RateLimitStore();

/**
 * Rate limit presets for different endpoints
 */
export const RATE_LIMIT_PRESETS = {
  /** Login: 5 attempts per 10 minutes (blocked up to 10 min after limit) */
  login: { limit: 5, windowMs: 10 * 60 * 1000 },
  /** Register: 3 attempts per 10 minutes */
  register: { limit: 3, windowMs: 10 * 60 * 1000 },
  /** Forgot password: 3 attempts per 15 minutes */
  forgotPassword: { limit: 3, windowMs: 15 * 60 * 1000 },
  /** OTP verification: 5 attempts per 5 minutes */
  verifyCode: { limit: 5, windowMs: 5 * 60 * 1000 },
  /** General API: 100 requests per minute */
  api: { limit: 100, windowMs: 60 * 1000 },
  /** Strict: 10 requests per 5 minutes */
  strict: { limit: 10, windowMs: 5 * 60 * 1000 },
} as const;

/**
 * Check rate limit for a given identifier
 *
 * @param identifier - Unique identifier (usually IP + endpoint)
 * @param config - Rate limit configuration
 * @returns Rate limit result with success status and headers info
 *
 * @example
 * ```ts
 * const result = checkRateLimit(`${ip}:login`, RATE_LIMIT_PRESETS.login);
 * if (!result.success) {
 *   return new Response('Too many requests', { status: 429 });
 * }
 * ```
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig = RATE_LIMIT_PRESETS.api,
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(identifier);

  // If no entry or window expired, create new entry
  if (!entry || entry.resetTime < now) {
    const resetTime = now + config.windowMs;
    store.set(identifier, { count: 1, resetTime });

    return {
      success: true,
      limit: config.limit,
      remaining: config.limit - 1,
      reset: resetTime,
    };
  }

  // Increment count
  entry.count += 1;
  store.set(identifier, entry);

  const remaining = Math.max(0, config.limit - entry.count);
  const success = entry.count <= config.limit;

  return {
    success,
    limit: config.limit,
    remaining,
    reset: entry.resetTime,
  };
}

/**
 * Get rate limit headers for response
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': result.limit.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': result.reset.toString(),
    ...(result.success
      ? {}
      : { 'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString() }),
  };
}

/**
 * Extract client IP from request headers
 * Works with Vercel, Cloudflare, and standard proxies
 */
export function getClientIP(request: Request): string {
  // Vercel
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIP = forwardedFor.split(',')[0];
    return firstIP?.trim() || 'unknown';
  }

  // Cloudflare
  const cfConnectingIP = request.headers.get('cf-connecting-ip');
  if (cfConnectingIP) {
    return cfConnectingIP;
  }

  // Real IP header (nginx)
  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }

  // Fallback
  return 'unknown';
}

/**
 * Create a rate limiter middleware function for API routes
 *
 * @example
 * ```ts
 * const loginLimiter = createRateLimiter('login', RATE_LIMIT_PRESETS.login);
 *
 * export async function POST(request: Request) {
 *   const rateLimitResponse = loginLimiter(request);
 *   if (rateLimitResponse) return rateLimitResponse;
 *
 *   // Continue with login logic...
 * }
 * ```
 */
export function createRateLimiter(
  endpoint: string,
  config: RateLimitConfig = RATE_LIMIT_PRESETS.api,
) {
  return function rateLimiter(request: Request): Response | null {
    const ip = getClientIP(request);
    const identifier = `${ip}:${endpoint}`;
    const result = checkRateLimit(identifier, config);

    if (!result.success) {
      return new Response(
        JSON.stringify({
          error: 'Too many requests',
          message:
            'Has excedido el límite de intentos. Por favor espera antes de intentar de nuevo.',
          retryAfter: Math.ceil((result.reset - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            ...getRateLimitHeaders(result),
          },
        },
      );
    }

    return null;
  };
}

/**
 * Reset rate limit for a specific identifier
 * Useful after successful authentication
 */
export function resetRateLimit(identifier: string): void {
  store.delete(identifier);
}

/**
 * Get current rate limit status without incrementing
 */
export function getRateLimitStatus(
  identifier: string,
  config: RateLimitConfig = RATE_LIMIT_PRESETS.api,
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(identifier);

  if (!entry || entry.resetTime < now) {
    return {
      success: true,
      limit: config.limit,
      remaining: config.limit,
      reset: now + config.windowMs,
    };
  }

  return {
    success: entry.count < config.limit,
    limit: config.limit,
    remaining: Math.max(0, config.limit - entry.count),
    reset: entry.resetTime,
  };
}
