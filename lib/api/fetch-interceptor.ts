/* eslint-disable no-nested-ternary */
/**
 * Fetch Interceptor
 * Drop-in replacement for native fetch() that adds structured logging.
 * Logs request/response details, sanitizes sensitive data, and tracks duration.
 */

import { logger } from '../logger';

const SENSITIVE_HEADERS = new Set(['authorization', 'cookie', 'set-cookie', 'x-api-key']);

const SENSITIVE_BODY_FIELDS = new Set([
  'password',
  'currentpassword',
  'newpassword',
  'token',
  'refresh_token',
  'access_token',
  'secret',
  'phone',
  'scopes',
]);

const MAX_ARRAY_LOG_ITEMS = process.env.NODE_ENV === 'development' ? 25 : 3;
const MAX_OBJECT_LOG_KEYS = process.env.NODE_ENV === 'development' ? 50 : 25;

let requestCounter = 0;

function generateRequestId(): string {
  requestCounter = (requestCounter + 1) % 100000;
  const random = Math.random().toString(36).substring(2, 6);
  return `req_${requestCounter}_${random}`;
}

function sanitizeHeaders(headers: HeadersInit | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!headers) return result;

  const entries: Iterable<[string, string]> =
    headers instanceof Headers
      ? headers.entries()
      : Array.isArray(headers)
        ? headers
        : Object.entries(headers);

  for (const [key, value] of entries) {
    if (SENSITIVE_HEADERS.has(key.toLowerCase())) {
      if (key.toLowerCase() === 'authorization' && value.includes(' ')) {
        const scheme = value.split(' ')[0];
        const token = value.split(' ').slice(1).join(' ');
        result[key] = `${scheme} ${maskValue(token)}`;
      } else {
        result[key] = maskValue(value);
      }
    } else {
      result[key] = value;
    }
  }

  return result;
}

function maskValue(val: unknown): string {
  const str = typeof val === 'string' ? val : JSON.stringify(val);
  if (str.length <= 6) return '******';
  return `${str?.slice(0, 3)}******${str?.slice(-3)}`;
}

function sanitizeAndTruncate(value: unknown, key?: string): unknown {
  if (key && SENSITIVE_BODY_FIELDS.has(key.toLowerCase())) {
    return maskValue(value);
  }
  if (Array.isArray(value)) {
    const truncated = value
      .slice(0, MAX_ARRAY_LOG_ITEMS)
      .map((item) => sanitizeAndTruncate(item));
    if (value.length > MAX_ARRAY_LOG_ITEMS) {
      truncated.push(`...(${value.length - MAX_ARRAY_LOG_ITEMS} more items)`);
    }
    return truncated;
  }
  if (typeof value === 'object' && value !== null) {
    const keys = Object.keys(value);
    const result: Record<string, unknown> = {};
    for (const k of keys.slice(0, MAX_OBJECT_LOG_KEYS)) {
      result[k] = sanitizeAndTruncate((value as Record<string, unknown>)[k], k);
    }
    if (keys.length > MAX_OBJECT_LOG_KEYS) {
      result['...'] = `(${keys.length - MAX_OBJECT_LOG_KEYS} more keys)`;
    }
    return result;
  }
  return value;
}

function sanitizeJson(raw: string): unknown {
  try {
    const parsed = JSON.parse(raw);
    return sanitizeAndTruncate(parsed);
  } catch {
    return '[unparseable body]';
  }
}

function sanitizeBody(body: BodyInit | null | undefined): unknown | undefined {
  if (!body || typeof body !== 'string') return undefined;
  return sanitizeJson(body);
}

async function readResponseBody(response: Response): Promise<unknown | undefined> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return undefined;

  try {
    const cloned = response.clone();
    const text = await cloned.text();
    if (!text) return undefined;
    return sanitizeJson(text);
  } catch {
    return '[unreadable response]';
  }
}

function extractRequestInfo(
  input: RequestInfo | URL,
  init?: RequestInit,
): { url: string; method: string } {
  let url: string;
  let method: string;

  if (typeof input === 'string') {
    url = input;
    method = init?.method ?? 'GET';
  } else if (input instanceof URL) {
    url = input.toString();
    method = init?.method ?? 'GET';
  } else {
    url = input.url;
    method = init?.method ?? input.method;
  }

  return { url, method: method.toUpperCase() };
}

export async function fetchWithLogger(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const requestId = generateRequestId();
  const { url, method } = extractRequestInfo(input, init);
  const startTime = performance.now();

  logger.debug(`[HTTP] --> ${method} ${url}`, {
    requestId,
    headers: sanitizeHeaders(init?.headers ?? undefined),
    body: sanitizeBody(init?.body),
  });

  try {
    const response = await fetch(input, init);
    const duration = Math.round(performance.now() - startTime);

    const responseContext = {
      requestId,
      status: response.status,
      statusText: response.statusText,
      duration,
      contentType: response.headers.get('content-type') ?? undefined,
    };

    const logMessage = `[HTTP] <-- ${response.status} ${response.statusText} ${method} ${url} (${duration}ms)`;
    const responseBody = await readResponseBody(response);

    if (response.status >= 500) {
      logger.error(logMessage, undefined, { ...responseContext, body: responseBody });
    } else if (response.status >= 400) {
      logger.warn(logMessage, { ...responseContext, body: responseBody });
    } else {
      logger.debug(logMessage, { ...responseContext, body: responseBody });
    }

    return response;
  } catch (error) {
    const duration = Math.round(performance.now() - startTime);

    logger.error(
      `[HTTP] !!! ${method} ${url} FAILED (${duration}ms)`,
      error instanceof Error ? error : undefined,
      { requestId, duration },
    );

    throw error;
  }
}
