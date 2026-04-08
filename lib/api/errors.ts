/**
 * API Error Handling
 * Custom error classes and utilities for API errors
 */

import type { ApiErrorResponse } from './types';

/** Error types */
export type ApiErrorType =
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'AUTH_ERROR'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';

/** API Error class */
export class ApiError extends Error {
  public readonly type: ApiErrorType;
  public readonly statusCode: number;
  public readonly code?: string;
  public readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    type: ApiErrorType,
    statusCode: number,
    code?: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;

    // Maintains proper stack trace for where error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }

  /** Check if error is a specific type */
  is(type: ApiErrorType): boolean {
    return this.type === type;
  }

  /** Check if error is an auth error (401 or 403) */
  isAuthError(): boolean {
    return this.type === 'AUTH_ERROR' || this.type === 'FORBIDDEN';
  }

  /** Get validation errors for a specific field */
  getFieldError(field: string): string | undefined {
    return this.errors?.[field]?.[0];
  }

  /** Convert to plain object for serialization */
  toJSON(): ApiErrorResponse {
    return {
      message: this.message,
      code: this.code,
      errors: this.errors,
      statusCode: this.statusCode,
    };
  }
}

/** Determine error type from status code */
function getErrorTypeFromStatus(status: number): ApiErrorType {
  switch (status) {
    case 400:
      return 'VALIDATION_ERROR';
    case 401:
      return 'AUTH_ERROR';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 408:
      return 'TIMEOUT_ERROR';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'SERVER_ERROR';
    default:
      return 'UNKNOWN_ERROR';
  }
}

/** Create ApiError from fetch Response */
export async function createApiErrorFromResponse(response: Response): Promise<ApiError> {
  const type = getErrorTypeFromStatus(response.status);

  try {
    const data = await response.json();
    return new ApiError(
      data.message || response.statusText,
      type,
      response.status,
      data.code,
      data.errors,
    );
  } catch {
    return new ApiError(
      response.statusText || 'Error desconocido',
      type,
      response.status,
    );
  }
}

/** Create ApiError from network/timeout errors */
export function createNetworkError(error: Error): ApiError {
  if (error.name === 'AbortError') {
    return new ApiError('La solicitud fue cancelada', 'TIMEOUT_ERROR', 0);
  }

  return new ApiError(error.message || 'Error de conexión', 'NETWORK_ERROR', 0);
}

/** Type guard to check if an error is an ApiError */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/** Get user-friendly message for error type */
export function getErrorMessage(error: ApiError): string {
  switch (error.type) {
    case 'NETWORK_ERROR':
      return 'Error de conexión. Verifica tu internet e intenta de nuevo.';
    case 'TIMEOUT_ERROR':
      return 'La solicitud tardó demasiado. Intenta de nuevo.';
    case 'AUTH_ERROR':
      return 'Tu sesión ha expirado. Inicia sesión de nuevo.';
    case 'FORBIDDEN':
      return 'No tienes permiso para realizar esta acción.';
    case 'NOT_FOUND':
      return 'El recurso solicitado no fue encontrado.';
    case 'VALIDATION_ERROR':
      return error.message || 'Los datos enviados no son válidos.';
    case 'SERVER_ERROR':
      return 'Error del servidor. Intenta más tarde.';
    default:
      return error.message || 'Ocurrió un error inesperado.';
  }
}
