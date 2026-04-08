/**
 * Logger
 * Structured logging system for the application
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: LogContext;
}

/** Check if we're in development mode */
const isDevelopment = process.env.NODE_ENV === 'development';

/** Check if we're on the server */
const isServer = typeof window === 'undefined';

/** Log level hierarchy (lower number = more verbose) */
const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

/** Configured minimum log level. Defaults to 'debug' in dev, 'info' in prod. */
const configuredLevel: LogLevel = (() => {
  const env = process.env.NEXT_PUBLIC_LOG_LEVEL ?? process.env.LOG_LEVEL;
  if (env && env in LOG_LEVEL_PRIORITY) return env as LogLevel;
  return isDevelopment ? 'debug' : 'info';
})();

/** Check if a given level should be logged */
function shouldLog(level: LogLevel): boolean {
  return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[configuredLevel];
}

/** Format log entry as JSON */
function formatLogEntry(entry: LogEntry): string {
  return JSON.stringify(entry);
}

/** Get current timestamp in ISO format */
function getTimestamp(): string {
  return new Date().toISOString();
}

/** Create a log entry */
function createLogEntry(
  level: LogLevel,
  message: string,
  context?: LogContext,
): LogEntry {
  return {
    timestamp: getTimestamp(),
    level,
    message,
    context,
  };
}

/** Output log to console (development) or structured format (production) */
function output(entry: LogEntry): void {
  if (isDevelopment) {
    const prefix = `[${entry.level.toUpperCase()}]`;
    const contextStr = entry.context ? `\n${JSON.stringify(entry.context, null, 2)}` : '';

    switch (entry.level) {
      case 'debug':
        // eslint-disable-next-line no-console
        console.debug(`${prefix} ${entry.message}${contextStr}`);
        break;
      case 'info':
        // eslint-disable-next-line no-console
        console.info(`${prefix} ${entry.message}${contextStr}`);
        break;
      case 'warn':
        console.warn(`${prefix} ${entry.message}${contextStr}`);
        break;
      case 'error':
        console.error(`${prefix} ${entry.message}${contextStr}`);
        break;
    }
  } else {
    // In production, output structured JSON (for log aggregators)
    // eslint-disable-next-line no-console
    console.log(formatLogEntry(entry));
  }
}

/**
 * Logger object
 */
export const logger = {
  /**
   * Debug level - controlled by LOG_LEVEL env var
   */
  debug(message: string, context?: LogContext): void {
    if (shouldLog('debug')) {
      output(createLogEntry('debug', message, context));
    }
  },

  /**
   * Info level - general information
   */
  info(message: string, context?: LogContext): void {
    output(createLogEntry('info', message, context));
  },

  /**
   * Warn level - warnings
   */
  warn(message: string, context?: LogContext): void {
    output(createLogEntry('warn', message, context));
  },

  /**
   * Error level - errors
   */
  error(message: string, error?: Error | unknown, context?: LogContext): void {
    const errorContext: LogContext = { ...context };

    if (error instanceof Error) {
      errorContext.errorName = error.name;
      errorContext.errorMessage = error.message;
      if (isDevelopment) {
        errorContext.stack = error.stack;
      }
    } else if (error) {
      errorContext.error = error;
    }

    output(createLogEntry('error', message, errorContext));
  },

  /**
   * Audit level - for financial/security-critical actions
   * Always logs regardless of environment
   */
  audit(action: string, context: LogContext): void {
    const entry: LogEntry = {
      timestamp: getTimestamp(),
      level: 'info',
      message: `[AUDIT] ${action}`,
      context: {
        ...context,
        audit: true,
        server: isServer,
      },
    };

    // Always output audit logs
    // eslint-disable-next-line no-console
    console.log(formatLogEntry(entry));
  },
};

export type Logger = typeof logger;
