import { logger } from '@/lib/logger';

import type HttpResponseDataInterface from '../interfaces/httpResponseDataInterface';

/**
 * Error input structure that can be received by the handler
 */
interface ErrorInput {
  code?: number;
  status_code?: number;
  error_code?: number;
  error_type?: string;
  message?: string;
  messages?: string;
  cause?: {
    code?: string;
  };
}

/**
 * Handles errors and returns a standardized HttpResponseDataInterface
 */
const handlerError = (error: ErrorInput | Error | unknown): HttpResponseDataInterface => {
  const err = error as ErrorInput;

  logger.error('Error caught by handler', error instanceof Error ? error : undefined, {
    errorInput: err,
  });

  // Connection refused error (backend server down)
  if (err?.cause?.code === 'ECONNREFUSED') {
    logger.error('Backend server connection refused');
    return {
      code: err?.code ?? 500,
      status_code: err?.status_code ?? 500,
      error_code: err?.error_code ?? 500,
      data: null,
      messages: 'Server Internal Error',
    };
  }

  // Error with error_code (API error response)
  if (err?.error_code) {
    return {
      code: err?.code ?? 4000,
      status_code: err?.status_code ?? 4000,
      error_code: err?.error_code ?? 4000,
      error_type: err?.error_type ?? err?.message ?? err?.messages ?? 'Other',
      data: null,
      messages: err?.message ?? err?.messages ?? 'Ups, Un error',
    };
  }

  // Error with messages
  if (err?.messages || err?.message) {
    return {
      code: err?.code ?? 410,
      status_code: err?.status_code ?? 410,
      error_code: err?.error_code ?? 410,
      error_type: err?.error_type ?? err?.message ?? err?.messages ?? 'Other',
      data: null,
      messages: err?.message ?? err?.messages ?? 'Ups, Un error',
    };
  }

  // Fallback for unknown errors
  return {
    code: err?.code ?? 0,
    status_code: err?.status_code ?? 0,
    error_code: err?.error_code ?? 0,
    error_type: err?.error_type ?? 'Other',
    data: null,
    messages: 'Ocurrió un error',
  };
};

export default handlerError;
