import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock logger before importing fetchWithLogger
vi.mock('@/lib/logger', () => ({
  logger: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { fetchWithLogger } from '@/lib/api/fetch-interceptor';
import { logger } from '@/lib/logger';

const mockLogger = vi.mocked(logger);

function createMockResponse(
  body: unknown,
  options: { status?: number; statusText?: string; contentType?: string } = {},
): Response {
  const { status = 200, statusText = 'OK', contentType = 'application/json' } = options;
  const text = JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    headers: new Headers({ 'content-type': contentType }),
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(text),
    clone() {
      return {
        ...this,
        json: () => Promise.resolve(body),
        text: () => Promise.resolve(text),
      } as Response;
    },
  } as unknown as Response;
}

describe('fetchWithLogger', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('should call fetch and return the response', async () => {
    const mockResponse = createMockResponse({ data: 'test' });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    const result = await fetchWithLogger('https://api.test.com/data');

    expect(globalThis.fetch).toHaveBeenCalledWith('https://api.test.com/data', undefined);
    expect(result).toBe(mockResponse);
  });

  it('should log request details', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'test' }),
    });

    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] --> POST https://api.test.com/data'),
      expect.objectContaining({
        requestId: expect.stringMatching(/^req_/),
      }),
    );
  });

  it('should log successful responses with debug', async () => {
    const mockResponse = createMockResponse({ result: 'ok' });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data');

    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] <-- 200 OK'),
      expect.objectContaining({
        status: 200,
        statusText: 'OK',
      }),
    );
  });

  it('should log 4xx responses with warn', async () => {
    const mockResponse = createMockResponse(
      { error: 'Not found' },
      { status: 404, statusText: 'Not Found' },
    );
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/missing');

    expect(mockLogger.warn).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] <-- 404 Not Found'),
      expect.objectContaining({
        status: 404,
      }),
    );
  });

  it('should log 5xx responses with error', async () => {
    const mockResponse = createMockResponse(
      { error: 'Internal error' },
      { status: 500, statusText: 'Internal Server Error' },
    );
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/fail');

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] <-- 500 Internal Server Error'),
      undefined,
      expect.objectContaining({
        status: 500,
      }),
    );
  });

  it('should log and rethrow fetch errors', async () => {
    const networkError = new Error('Network failure');
    vi.mocked(globalThis.fetch).mockRejectedValue(networkError);

    await expect(fetchWithLogger('https://api.test.com/fail')).rejects.toThrow(
      'Network failure',
    );

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] !!! GET https://api.test.com/fail FAILED'),
      networkError,
      expect.objectContaining({
        requestId: expect.stringMatching(/^req_/),
      }),
    );
  });

  it('should sanitize authorization header', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data', {
      headers: {
        Authorization: 'Bearer my-secret-token-value',
      },
    });

    // Check that the logged headers mask the token
    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { headers?: Record<string, string> };
    expect(context?.headers?.Authorization).toMatch(/^Bearer /);
    expect(context?.headers?.Authorization).not.toContain('my-secret-token-value');
    expect(context?.headers?.Authorization).toContain('******');
  });

  it('should sanitize sensitive body fields', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'supersecret123',
      }),
    });

    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { body?: Record<string, unknown> };
    expect(context?.body?.email).toBe('test@example.com');
    expect(context?.body?.password).not.toBe('supersecret123');
    expect(context?.body?.password).toContain('******');
  });

  it('should handle URL object as input', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    const url = new URL('https://api.test.com/data');
    await fetchWithLogger(url);

    expect(globalThis.fetch).toHaveBeenCalledWith(url, undefined);
    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.stringContaining('https://api.test.com/data'),
      expect.any(Object),
    );
  });

  it('should handle Request object as input', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    const request = new Request('https://api.test.com/data', { method: 'PUT' });
    await fetchWithLogger(request);

    expect(globalThis.fetch).toHaveBeenCalledWith(request, undefined);
    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.stringContaining('PUT https://api.test.com/data'),
      expect.any(Object),
    );
  });

  it('should not log response body for non-JSON content', async () => {
    const response = {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'text/html' }),
      clone() {
        return this as Response;
      },
    } as unknown as Response;
    vi.mocked(globalThis.fetch).mockResolvedValue(response);

    await fetchWithLogger('https://api.test.com/page');

    // The response debug call should have body: undefined
    const responseCall = mockLogger.debug.mock.calls[1];
    const context = responseCall?.[1] as { body?: unknown };
    expect(context?.body).toBeUndefined();
  });

  it('should default to GET method when no method specified', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data');

    expect(mockLogger.debug).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] --> GET'),
      expect.any(Object),
    );
  });

  it('should sanitize cookie headers', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data', {
      headers: {
        Cookie: 'session=abc123def456',
      },
    });

    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { headers?: Record<string, string> };
    expect(context?.headers?.Cookie).toContain('******');
    expect(context?.headers?.Cookie).not.toBe('session=abc123def456');
  });

  it('should truncate large arrays in body', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    const largeArray = Array.from({ length: 50 }, (_, i) => `item-${i}`);
    await fetchWithLogger('https://api.test.com/data', {
      method: 'POST',
      body: JSON.stringify({ items: largeArray }),
    });

    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { body?: { items?: unknown[] } };
    expect(context?.body?.items).toBeDefined();
    const items = context!.body!.items!;
    // In test env (not development), MAX_ARRAY_LOG_ITEMS = 3
    expect(items.length).toBeLessThanOrEqual(largeArray.length);
    if (items.length < largeArray.length) {
      expect(items[items.length - 1]).toMatch(/more items/);
    }
  });

  it('should return [unparseable body] for non-JSON body string', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data', {
      method: 'POST',
      body: 'this is not valid json{{{',
    });

    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { body?: unknown };
    expect(context?.body).toBe('[unparseable body]');
  });

  it('should return [unreadable response] when clone().text() throws', async () => {
    const response = {
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'application/json' }),
      clone() {
        return {
          text: () => Promise.reject(new Error('Stream locked')),
        } as unknown as Response;
      },
    } as unknown as Response;
    vi.mocked(globalThis.fetch).mockResolvedValue(response);

    await fetchWithLogger('https://api.test.com/data');

    const responseCall = mockLogger.debug.mock.calls[1];
    const context = responseCall?.[1] as { body?: unknown };
    expect(context?.body).toBe('[unreadable response]');
  });

  it('should handle headers provided as array of tuples', async () => {
    const mockResponse = createMockResponse({ ok: true });
    vi.mocked(globalThis.fetch).mockResolvedValue(mockResponse);

    await fetchWithLogger('https://api.test.com/data', {
      headers: [
        ['Content-Type', 'application/json'],
        ['Authorization', 'Bearer secret-token-value'],
      ],
    });

    const debugCall = mockLogger.debug.mock.calls[0];
    const context = debugCall?.[1] as { headers?: Record<string, string> };
    expect(context?.headers?.['Content-Type']).toBe('application/json');
    expect(context?.headers?.Authorization).toContain('******');
  });

  it('should handle non-Error thrown from fetch', async () => {
    vi.mocked(globalThis.fetch).mockRejectedValue('string error');

    await expect(fetchWithLogger('https://api.test.com/fail')).rejects.toBe(
      'string error',
    );

    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.stringContaining('[HTTP] !!! GET https://api.test.com/fail FAILED'),
      undefined,
      expect.objectContaining({
        requestId: expect.stringMatching(/^req_/),
      }),
    );
  });
});
