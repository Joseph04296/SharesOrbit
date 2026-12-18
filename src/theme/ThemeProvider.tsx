import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';

import {
  createShadow,
  createTypography,
  darkColors,
  lightColors,
  type ThemeColors,
  type ThemeShadow,
  type TypographyStyles,
} from '@/constants';
import { storage } from '@/services/storage';

export type ThemeMode = 'dark' | 'light' | 'system';
export type ThemeScheme = 'dark' | 'light';

export interface ThemeTokens {
  /** The user's preference: dark, light, or follow the system. */
  mode: ThemeMode;
  /** The resolved scheme actually in use. */
  scheme: ThemeScheme;
  /** False until the persisted preference has loaded from storage. */
  hydrated: boolean;
  colors: ThemeColors;
  typography: TypographyStyles;
  shadow: ThemeShadow;
  setMode: (mode: ThemeMode) => void;
}

const THEME_STORAGE_KEY = 'sharesorbit.theme';

const ThemeContext = createContext<ThemeTokens | null>(null);

function parseMode(value: unknown): ThemeMode {
  return value === 'light' || value === 'system' ? value : 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    void storage
      .get<ThemeMode>(THEME_STORAGE_KEY, 'dark')
      .then((saved) => {
        if (mounted) setModeState(parseMode(saved));
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void storage.set(THEME_STORAGE_KEY, next);
  }, []);

  const scheme: ThemeScheme =
    mode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : mode;

  const value = useMemo<ThemeTokens>(() => {
    const colors = scheme === 'light' ? lightColors : darkColors;
    return {
      mode,
      scheme,
      hydrated,
      colors,
      typography: createTypography(colors),
      shadow: createShadow(scheme),
      setMode,
    };
  }, [mode, scheme, hydrated, setMode]);

  // Keep native surfaces (keyboard, alerts, root view) in sync with the app.
  // React Native Web's Appearance has no setColorScheme, so guard the call.
  useEffect(() => {
    const setter = (Appearance as typeof Appearance & {
      setColorScheme?: (colorScheme: 'light' | 'dark' | 'auto' | null) => void;
    }).setColorScheme;
    if (typeof setter === 'function') {
      setter.call(Appearance, mode === 'system' ? 'auto' : mode);
    }
  }, [mode]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(value.colors.background.main).catch(() => {});
  }, [value.colors.background.main]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeTokens {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return theme;
}
