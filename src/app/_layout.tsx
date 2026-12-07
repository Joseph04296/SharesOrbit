import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';

import { Colors } from '@/constants';

const MIN_SPLASH_MS = 2500;
const SPLASH_FAILSAFE_MS = 5000;

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.accent.mint,
    background: Colors.background.main,
    card: Colors.background.main,
    text: Colors.text.primary,
    border: Colors.border.light,
    notification: Colors.error.main,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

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

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background.main },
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
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
