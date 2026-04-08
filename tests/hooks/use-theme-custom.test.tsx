import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  ThemeCustomProvider,
  useThemeBrandColors,
  useThemeCustomization,
} from '@/hooks/use-theme-custom';

function createWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeCustomProvider>{children}</ThemeCustomProvider>;
  };
}

describe('useThemeCustomization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear cookies
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  it('should throw error when used outside provider', () => {
    expect(() => {
      renderHook(() => useThemeCustomization());
    }).toThrow('useThemeCustomization must be used within a ThemeCustomProvider');
  });

  it('should return default theme when no cookie is set', async () => {
    const { result } = renderHook(() => useThemeCustomization(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.theme.primary_color).toBe(
      process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? '#93407A',
    );
    expect(result.current.theme.secondary_color).toBe(
      process.env.NEXT_PUBLIC_SECONDARY_COLOR ?? '#290C10',
    );
  });

  it('should load theme from cookie', async () => {
    const cookieTheme = {
      tree_level: 2,
      logo_url: 'https://example.com/logo.png',
      primary_color: '#FF0000',
      secondary_color: '#00FF00',
      welcome_text: 'Hello',
      background_image_url: null,
      status: 'active',
    };

    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: `app-theme=${encodeURIComponent(JSON.stringify(cookieTheme))}`,
    });

    const { result } = renderHook(() => useThemeCustomization(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.theme.primary_color).toBe('#FF0000');
    expect(result.current.theme.secondary_color).toBe('#00FF00');
    expect(result.current.theme.welcome_text).toBe('Hello');
  });

  it('should use default theme when cookie is invalid JSON', async () => {
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: 'app-theme=invalid-json',
    });

    const { result } = renderHook(() => useThemeCustomization(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Falls back to default
    expect(result.current.theme.primary_color).toBe(
      process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? '#93407A',
    );
  });

  it('should allow changing theme via changeTheme', async () => {
    const { result } = renderHook(() => useThemeCustomization(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const newTheme = {
      tree_level: 3,
      logo_url: 'https://example.com/new-logo.png',
      primary_color: '#AABBCC',
      secondary_color: '#DDEEFF',
      welcome_text: 'New Welcome',
      background_image_url: 'https://example.com/bg.jpg',
      status: 'active',
    };

    act(() => {
      result.current.changeTheme(newTheme);
    });

    expect(result.current.theme.primary_color).toBe('#AABBCC');
    expect(result.current.theme.secondary_color).toBe('#DDEEFF');
  });
});

describe('useThemeBrandColors', () => {
  beforeEach(() => {
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  it('should return null when used outside provider', () => {
    const { result } = renderHook(() => useThemeBrandColors());
    expect(result.current).toBeNull();
  });

  it('should return brand colors when inside provider', async () => {
    const { result } = renderHook(() => useThemeBrandColors(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current).not.toBeNull();
    });

    expect(result.current?.primary).toBe(
      process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? '#93407A',
    );
    expect(result.current?.secondary).toBe(
      process.env.NEXT_PUBLIC_SECONDARY_COLOR ?? '#290C10',
    );
  });
});
