import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/utils';

describe('utils', () => {
  describe('cn (classNames utility)', () => {
    it('should merge single class string', () => {
      expect(cn('text-red-500')).toBe('text-red-500');
    });

    it('should merge multiple class strings', () => {
      expect(cn('text-red-500', 'bg-blue-500')).toBe('text-red-500 bg-blue-500');
    });

    it('should handle undefined values', () => {
      expect(cn('text-red-500', undefined, 'bg-blue-500')).toBe(
        'text-red-500 bg-blue-500',
      );
    });

    it('should handle null values', () => {
      expect(cn('text-red-500', null, 'bg-blue-500')).toBe('text-red-500 bg-blue-500');
    });

    it('should handle boolean false values', () => {
      expect(cn('text-red-500', false, 'bg-blue-500')).toBe('text-red-500 bg-blue-500');
    });

    it('should handle conditional classes', () => {
      const isActive = true;
      const isDisabled = false;

      expect(
        cn('base-class', isActive && 'active-class', isDisabled && 'disabled-class'),
      ).toBe('base-class active-class');
    });

    it('should handle object notation', () => {
      expect(
        cn({
          'text-red-500': true,
          'text-blue-500': false,
          'bg-gray-100': true,
        }),
      ).toBe('text-red-500 bg-gray-100');
    });

    it('should handle array notation', () => {
      expect(cn(['text-red-500', 'bg-blue-500'])).toBe('text-red-500 bg-blue-500');
    });

    it('should merge conflicting Tailwind classes (last wins)', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
      expect(cn('p-4', 'p-8')).toBe('p-8');
      expect(cn('mt-2', 'mt-4')).toBe('mt-4');
    });

    it('should merge conflicting padding classes correctly', () => {
      expect(cn('px-4', 'px-8')).toBe('px-8');
      expect(cn('py-2', 'py-4')).toBe('py-4');
      expect(cn('p-2', 'px-4')).toBe('p-2 px-4');
    });

    it('should merge conflicting margin classes correctly', () => {
      expect(cn('mx-auto', 'mx-4')).toBe('mx-4');
      expect(cn('my-2', 'my-8')).toBe('my-8');
    });

    it('should handle mixed inputs', () => {
      const dynamicClass = 'dynamic-class';
      const shouldApply = true;

      expect(
        cn(
          'base-class',
          dynamicClass,
          shouldApply && 'conditional-class',
          { 'object-class': true },
          ['array-class'],
        ),
      ).toBe('base-class dynamic-class conditional-class object-class array-class');
    });

    it('should handle empty inputs', () => {
      expect(cn()).toBe('');
      expect(cn('')).toBe('');
      expect(cn('', '')).toBe('');
    });

    it('should handle whitespace in class names', () => {
      expect(cn('  text-red-500  ', '  bg-blue-500  ')).toBe('text-red-500 bg-blue-500');
    });

    it('should merge responsive variants correctly', () => {
      expect(cn('md:text-lg', 'md:text-xl')).toBe('md:text-xl');
      expect(cn('lg:p-4', 'lg:p-8')).toBe('lg:p-8');
    });

    it('should keep different responsive variants', () => {
      expect(cn('sm:text-sm', 'md:text-lg', 'lg:text-xl')).toBe(
        'sm:text-sm md:text-lg lg:text-xl',
      );
    });

    it('should merge state variants correctly', () => {
      expect(cn('hover:bg-red-500', 'hover:bg-blue-500')).toBe('hover:bg-blue-500');
      expect(cn('focus:ring-2', 'focus:ring-4')).toBe('focus:ring-4');
    });

    it('should handle complex component styling', () => {
      const baseButton = 'px-4 py-2 rounded font-medium';
      const primaryVariant = 'bg-blue-500 text-white hover:bg-blue-600';
      const sizeOverride = 'px-8 py-4';

      expect(cn(baseButton, primaryVariant, sizeOverride)).toBe(
        'rounded font-medium bg-blue-500 text-white hover:bg-blue-600 px-8 py-4',
      );
    });

    it('should handle dark mode classes', () => {
      expect(cn('bg-white', 'dark:bg-gray-900')).toBe('bg-white dark:bg-gray-900');
      expect(cn('dark:bg-gray-800', 'dark:bg-gray-900')).toBe('dark:bg-gray-900');
    });

    it('should preserve non-conflicting classes', () => {
      expect(cn('text-red-500', 'bg-blue-500', 'rounded', 'shadow')).toBe(
        'text-red-500 bg-blue-500 rounded shadow',
      );
    });

    it('should handle flexbox and grid utilities', () => {
      expect(cn('flex', 'items-center', 'justify-between')).toBe(
        'flex items-center justify-between',
      );
      expect(cn('grid', 'grid-cols-3', 'gap-4')).toBe('grid grid-cols-3 gap-4');
    });

    it('should merge width/height utilities', () => {
      expect(cn('w-full', 'w-1/2')).toBe('w-1/2');
      expect(cn('h-screen', 'h-64')).toBe('h-64');
    });
  });
});
