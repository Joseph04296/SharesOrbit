import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { satoshiFonts } from '@/constants';
import { ThemeProvider, useTheme } from '@/theme';

// Fonts are bundled, and the theme hydrates from storage in a few milliseconds,
// so the splash only needs to cover that hand-off. The short floor avoids a
// one-frame flash if both resolve before the first paint.
const MIN_SPLASH_MS = 350;
const SPLASH_FAILSAFE_MS = 5000;

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 250, fade: true });

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}

function RootLayoutContent() {
  const { scheme, colors, hydrated } = useTheme();

  const [fontsLoaded, fontError] = useFonts(satoshiFonts);
  const fontsReady = fontsLoaded || Boolean(fontError);
  const ready = fontsReady && hydrated;

  // Hold the splash until the theme preference is known as well as the fonts,
  // so a light-theme user never sees a dark frame first.
  useEffect(() => {
    if (!ready) return;

    const timer = setTimeout(() => SplashScreen.hide(), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  // Hard fallback: if font loading stalls, still release the splash screen.
  useEffect(() => {
    const failsafe = setTimeout(() => SplashScreen.hide(), SPLASH_FAILSAFE_MS);
    return () => clearTimeout(failsafe);
  }, []);

  if (!ready) {
    return null;
  }

  const baseTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.accent.mint,
      background: colors.background.main,
      card: colors.background.nav,
      text: colors.text.primary,
      border: colors.border.light,
      notification: colors.error.main,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background.main },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="statements" />
        <Stack.Screen name="stock" />
        <Stack.Screen name="trade" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}
