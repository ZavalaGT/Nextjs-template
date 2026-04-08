type DateInput = Date | string | number;

/**
 * Parses a date input into a Date object
 */
function parseDate(date: DateInput): Date {
  if (date instanceof Date) {
    return date;
  }
  return new Date(date);
}

/**
 * Checks if a date is valid
 */
export function isValidDate(date: DateInput): boolean {
  const parsed = parseDate(date);
  return !isNaN(parsed.getTime());
}

/**
 * Formats a date in short format: "24/01/2024"
 */
export function dateFormatShort(date: DateInput, locale: string = 'es-MX'): string {
  if (!isValidDate(date)) {
    return 'Fecha inválida';
  }

  const parsed = parseDate(date);
  return parsed.toLocaleDateString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Formats a date in long format: "24 de enero de 2024"
 */
export function dateFormatLong(date: DateInput, locale: string = 'es-MX'): string {
  if (!isValidDate(date)) {
    return 'Fecha inválida';
  }

  const parsed = parseDate(date);
  return parsed.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Formats a date with time: "24/01/2024 14:30"
 */
export function dateTimeFormat(date: DateInput, locale: string = 'es-MX'): string {
  if (!isValidDate(date)) {
    return 'Fecha inválida';
  }

  const parsed = parseDate(date);
  return parsed.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats time only: "14:30"
 */
export function timeFormat(date: DateInput, locale: string = 'es-MX'): string {
  if (!isValidDate(date)) {
    return 'Hora inválida';
  }

  const parsed = parseDate(date);
  return parsed.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns relative time: "hace 5 minutos", "en 2 horas"
 */
export function formatRelativeTime(date: DateInput, locale: string = 'es-MX'): string {
  if (!isValidDate(date)) {
    return 'Fecha inválida';
  }

  const parsed = parseDate(date);
  const now = new Date();
  const diffMs = parsed.getTime() - now.getTime();
  const diffSeconds = Math.round(diffMs / 1000);
  const diffMinutes = Math.round(diffSeconds / 60);
  const diffHours = Math.round(diffMinutes / 60);
  const diffDays = Math.round(diffHours / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (Math.abs(diffSeconds) < 60) {
    return rtf.format(diffSeconds, 'second');
  }
  if (Math.abs(diffMinutes) < 60) {
    return rtf.format(diffMinutes, 'minute');
  }
  if (Math.abs(diffHours) < 24) {
    return rtf.format(diffHours, 'hour');
  }
  if (Math.abs(diffDays) < 30) {
    return rtf.format(diffDays, 'day');
  }

  // For dates more than 30 days, show the actual date
  return dateFormatShort(parsed, locale);
}

/**
 * Gets the start of day (00:00:00.000)
 */
export function startOfDay(date: DateInput): Date {
  const parsed = parseDate(date);
  const result = new Date(parsed);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Gets the end of day (23:59:59.999)
 */
export function endOfDay(date: DateInput): Date {
  const parsed = parseDate(date);
  const result = new Date(parsed);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Checks if two dates are the same day
 */
export function isSameDay(date1: DateInput, date2: DateInput): boolean {
  if (!isValidDate(date1) || !isValidDate(date2)) {
    return false;
  }

  const d1 = startOfDay(date1);
  const d2 = startOfDay(date2);
  return d1.getTime() === d2.getTime();
}

/**
 * Checks if a date is today
 */
export function isToday(date: DateInput): boolean {
  return isSameDay(date, new Date());
}
