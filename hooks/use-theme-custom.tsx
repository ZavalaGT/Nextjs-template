'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

export interface ThemeSettings {
  tree_level: number;
  logo_url: string;
  primary_color: string;
  secondary_color: string;
  welcome_text: string;
  background_image_url: string | null;
  status: string;
}

const DEFAULT_THEME: ThemeSettings = {
  tree_level: 1,
  logo_url: '',
  primary_color: process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? '#93407A',
  secondary_color: process.env.NEXT_PUBLIC_SECONDARY_COLOR ?? '#290C10',
  welcome_text: process.env.NEXT_PUBLIC_AUTH_WELCOME_TEXT ?? '',
  background_image_url: null,
  status: 'active',
};

const THEME_COOKIE_NAME = 'app-theme';

interface ThemeCustomContextValue {
  theme: ThemeSettings;
  isLoading: boolean;
  changeTheme: (newTheme: ThemeSettings) => void;
}

const ThemeCustomContext = createContext<ThemeCustomContextValue | null>(null);

function getThemeFromCookie(): ThemeSettings | null {
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${THEME_COOKIE_NAME}=([^;]*)`),
    );
    if (!match?.[1]) return null;
    return JSON.parse(decodeURIComponent(match[1])) as ThemeSettings;
  } catch {
    return null;
  }
}

interface ThemeCustomProviderProps {
  children: ReactNode;
}

export function ThemeCustomProvider({ children }: ThemeCustomProviderProps) {
  const [isLoading, setLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);

  useEffect(() => {
    const cookieTheme = getThemeFromCookie();
    if (cookieTheme) {
      setTheme(cookieTheme);
    }
    setLoading(false);
  }, []);

  const value: ThemeCustomContextValue = {
    theme,
    isLoading,
    changeTheme: setTheme,
  };

  return (
    <ThemeCustomContext.Provider value={value}>{children}</ThemeCustomContext.Provider>
  );
}

export function useThemeCustomization() {
  const context = useContext(ThemeCustomContext);
  if (!context) {
    throw new Error('useThemeCustomization must be used within a ThemeCustomProvider');
  }
  return context;
}

export function useThemeBrandColors() {
  const context = useContext(ThemeCustomContext);
  if (!context) return null;
  return {
    primary: context.theme.primary_color,
    secondary: context.theme.secondary_color,
  };
}
