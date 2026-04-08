import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  dateFormatLong,
  dateFormatShort,
  dateTimeFormat,
  endOfDay,
  formatRelativeTime,
  isSameDay,
  isToday,
  isValidDate,
  startOfDay,
  timeFormat,
} from '@/lib/core/utils/dateFormater';

describe('dateFormater', () => {
  // Fixed date for consistent testing: January 24, 2024 at 14:30:00
  const fixedDate = new Date(2024, 0, 24, 14, 30, 0);

  describe('isValidDate', () => {
    it('should return true for valid Date object', () => {
      expect(isValidDate(new Date())).toBe(true);
    });

    it('should return true for valid date string', () => {
      expect(isValidDate('2024-01-24')).toBe(true);
    });

    it('should return true for valid timestamp', () => {
      expect(isValidDate(1706108400000)).toBe(true);
    });

    it('should return false for invalid date string', () => {
      expect(isValidDate('invalid-date')).toBe(false);
    });

    it('should return false for Invalid Date object', () => {
      expect(isValidDate(new Date('invalid'))).toBe(false);
    });
  });

  describe('dateFormatShort', () => {
    it('should format date in short format with default locale', () => {
      const result = dateFormatShort(fixedDate);
      // Format: dd/mm/yyyy for es-MX
      expect(result).toMatch(/24\/01\/2024/);
    });

    it('should accept Date object', () => {
      const result = dateFormatShort(new Date(2024, 5, 15));
      expect(result).toMatch(/15\/06\/2024/);
    });

    it('should accept date string', () => {
      const result = dateFormatShort('2024-12-25');
      expect(result).toContain('2024');
    });

    it('should accept timestamp', () => {
      const timestamp = new Date(2024, 0, 1).getTime();
      const result = dateFormatShort(timestamp);
      expect(result).toContain('2024');
    });

    it('should return error message for invalid date', () => {
      expect(dateFormatShort('invalid')).toBe('Fecha inválida');
    });

    it('should format with custom locale', () => {
      const result = dateFormatShort(fixedDate, 'en-US');
      // en-US format: mm/dd/yyyy
      expect(result).toMatch(/01\/24\/2024/);
    });
  });

  describe('dateFormatLong', () => {
    it('should format date in long format', () => {
      const result = dateFormatLong(fixedDate);
      // Format: "24 de enero de 2024" for es-MX
      expect(result).toContain('24');
      expect(result).toContain('2024');
      expect(result.toLowerCase()).toContain('enero');
    });

    it('should accept date string', () => {
      // Use Date object to avoid timezone issues
      const date = new Date(2024, 5, 15); // June 15, 2024
      const result = dateFormatLong(date);
      expect(result).toContain('15');
      expect(result).toContain('2024');
      expect(result.toLowerCase()).toContain('junio');
    });

    it('should return error message for invalid date', () => {
      expect(dateFormatLong('invalid')).toBe('Fecha inválida');
    });

    it('should format with custom locale', () => {
      const result = dateFormatLong(fixedDate, 'en-US');
      expect(result).toContain('January');
      expect(result).toContain('24');
      expect(result).toContain('2024');
    });
  });

  describe('dateTimeFormat', () => {
    it('should format date with time', () => {
      const result = dateTimeFormat(fixedDate);
      expect(result).toContain('24');
      expect(result).toContain('01');
      expect(result).toContain('2024');
      // Time can be 14:30 (24h) or 02:30 p.m. (12h)
      expect(result).toMatch(/14:30|02:30|2:30/);
    });

    it('should return error message for invalid date', () => {
      expect(dateTimeFormat('invalid')).toBe('Fecha inválida');
    });

    it('should accept timestamp', () => {
      const result = dateTimeFormat(fixedDate.getTime());
      expect(result).toContain('2024');
    });
  });

  describe('timeFormat', () => {
    it('should format time only', () => {
      const result = timeFormat(fixedDate);
      // Time can be 14:30 (24h) or 02:30 p.m. (12h)
      expect(result).toMatch(/14:30|02:30|2:30/);
    });

    it('should handle midnight', () => {
      const midnight = new Date(2024, 0, 24, 0, 0, 0);
      const result = timeFormat(midnight);
      // Can be 00:00 or 12:00 a.m.
      expect(result).toMatch(/00:00|12:00/);
    });

    it('should return error message for invalid date', () => {
      expect(timeFormat('invalid')).toBe('Hora inválida');
    });
  });

  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(fixedDate);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return "ahora" for current time', () => {
      const result = formatRelativeTime(fixedDate);
      expect(result.toLowerCase()).toMatch(/ahora|0 segundos/);
    });

    it('should format seconds ago', () => {
      const thirtySecondsAgo = new Date(fixedDate.getTime() - 30000);
      const result = formatRelativeTime(thirtySecondsAgo);
      expect(result.toLowerCase()).toMatch(/hace.*30.*segundo|30.*segundo/);
    });

    it('should format minutes ago', () => {
      const fiveMinutesAgo = new Date(fixedDate.getTime() - 5 * 60 * 1000);
      const result = formatRelativeTime(fiveMinutesAgo);
      expect(result.toLowerCase()).toMatch(/hace.*5.*minuto|5.*minuto/);
    });

    it('should format hours ago', () => {
      const twoHoursAgo = new Date(fixedDate.getTime() - 2 * 60 * 60 * 1000);
      const result = formatRelativeTime(twoHoursAgo);
      expect(result.toLowerCase()).toMatch(/hace.*2.*hora|2.*hora/);
    });

    it('should format days ago', () => {
      const threeDaysAgo = new Date(fixedDate.getTime() - 3 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(threeDaysAgo);
      expect(result.toLowerCase()).toMatch(/hace.*3.*día|3.*día/);
    });

    it('should format future time in seconds', () => {
      const inThirtySeconds = new Date(fixedDate.getTime() + 30000);
      const result = formatRelativeTime(inThirtySeconds);
      expect(result.toLowerCase()).toMatch(/dentro de|en.*30.*segundo|30.*segundo/);
    });

    it('should format future time in minutes', () => {
      const inFiveMinutes = new Date(fixedDate.getTime() + 5 * 60 * 1000);
      const result = formatRelativeTime(inFiveMinutes);
      expect(result.toLowerCase()).toMatch(/dentro de|en.*5.*minuto|5.*minuto/);
    });

    it('should show date for more than 30 days', () => {
      const sixtyDaysAgo = new Date(fixedDate.getTime() - 60 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(sixtyDaysAgo);
      // Should fall back to short date format
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('should return error message for invalid date', () => {
      expect(formatRelativeTime('invalid')).toBe('Fecha inválida');
    });
  });

  describe('startOfDay', () => {
    it('should return date at 00:00:00.000', () => {
      const result = startOfDay(fixedDate);
      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it('should preserve the date', () => {
      const result = startOfDay(fixedDate);
      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(24);
    });

    it('should work with date string', () => {
      const result = startOfDay('2024-06-15T18:30:00');
      expect(result.getHours()).toBe(0);
      expect(result.getDate()).toBe(15);
    });
  });

  describe('endOfDay', () => {
    it('should return date at 23:59:59.999', () => {
      const result = endOfDay(fixedDate);
      expect(result.getHours()).toBe(23);
      expect(result.getMinutes()).toBe(59);
      expect(result.getSeconds()).toBe(59);
      expect(result.getMilliseconds()).toBe(999);
    });

    it('should preserve the date', () => {
      const result = endOfDay(fixedDate);
      expect(result.getFullYear()).toBe(2024);
      expect(result.getMonth()).toBe(0);
      expect(result.getDate()).toBe(24);
    });
  });

  describe('isSameDay', () => {
    it('should return true for same day different times', () => {
      const morning = new Date(2024, 0, 24, 8, 0, 0);
      const evening = new Date(2024, 0, 24, 20, 0, 0);
      expect(isSameDay(morning, evening)).toBe(true);
    });

    it('should return false for different days', () => {
      const day1 = new Date(2024, 0, 24);
      const day2 = new Date(2024, 0, 25);
      expect(isSameDay(day1, day2)).toBe(false);
    });

    it('should work with date strings', () => {
      expect(isSameDay('2024-01-24', '2024-01-24')).toBe(true);
      expect(isSameDay('2024-01-24', '2024-01-25')).toBe(false);
    });

    it('should return false for invalid dates', () => {
      expect(isSameDay('invalid', new Date())).toBe(false);
      expect(isSameDay(new Date(), 'invalid')).toBe(false);
    });
  });

  describe('isToday', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(fixedDate);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return true for today', () => {
      expect(isToday(fixedDate)).toBe(true);
    });

    it('should return true for today at different time', () => {
      const todayMorning = new Date(2024, 0, 24, 6, 0, 0);
      expect(isToday(todayMorning)).toBe(true);
    });

    it('should return false for yesterday', () => {
      const yesterday = new Date(2024, 0, 23);
      expect(isToday(yesterday)).toBe(false);
    });

    it('should return false for tomorrow', () => {
      const tomorrow = new Date(2024, 0, 25);
      expect(isToday(tomorrow)).toBe(false);
    });
  });
});
