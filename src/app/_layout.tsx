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

const MIN_SPLASH_MS = 2500;
const SPLASH_FAILSAFE_MS = 5000;

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}

function RootLayoutContent() {
  const { scheme, colors } = useTheme();

  const [fontsLoaded, fontError] = useFonts(satoshiFonts);

  // Always show the native splash for at least MIN_SPLASH_MS.
  useEffect(() => {
    if (!fontsLoaded && !fontError) return;

    const timer = setTimeout(() => SplashScreen.hide(), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [fontsLoaded, fontError]);

  // Hard fallback: if font loading stalls, still release the splash screen.
  useEffect(() => {
    const failsafe = setTimeout(() => SplashScreen.hide(), SPLASH_FAILSAFE_MS);
    return () => clearTimeout(failsafe);
  }, []);

  if (!fontsLoaded && !fontError) {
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
