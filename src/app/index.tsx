import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Button } from '@/components';
import { BrandMark } from '@/components/auth';
import { OrbitVisual } from '@/components/onboarding/OrbitVisual';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { auth } from '@/services';
import { darkColors, Spacing, createTypography } from '@/constants';
import { useThemeStyles } from '@/theme';

/**
 * Onboarding always uses the dark brand palette: the orbital artwork and the
 * wordmark are designed for a near-black canvas, so forcing dark keeps the
 * composition legible in both app themes.
 */
export default function OnboardingScreen() {
  const styles = useThemeStyles(createStyles);
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [busy, setBusy] = useState(false);

  const [contentOpacity] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  const [contentTranslate] = useState(() => new Animated.Value(reduceMotion ? 0 : 14));

  useEffect(() => {
    if (reduceMotion) {
      contentOpacity.setValue(1);
      contentTranslate.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 700,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslate, {
        toValue: 0,
        duration: 700,
        delay: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentOpacity, contentTranslate, reduceMotion]);

  const handleGetStarted = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const user = await auth.getCurrentUser();
      router.push(user ? '/home' : '/register');
    } finally {
      // Route change usually unmounts this screen; reset as a safety net.
      setBusy(false);
    }
  };

  const handleSignIn = () => {
    router.push('/login');
  };

  const orbitSize = Math.min(width - Spacing.lg * 2, height * 0.42, 340);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <BrandMark height={30} onDark />
          <Pressable
            onPress={() => void handleGetStarted()}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            hitSlop={8}
            style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.visualWrap}>
            <OrbitVisual size={orbitSize} />
          </View>

          <Animated.View
            style={[
              styles.copyBlock,
              { opacity: contentOpacity, transform: [{ translateY: contentTranslate }] },
            ]}
          >
            <Text style={styles.headline}>Invest in your future.</Text>
            <Text style={styles.subheading}>
              Discover opportunities. Follow the market. Build your investment journey with SharesOrbit.
            </Text>
          </Animated.View>
        </ScrollView>

        <Animated.View
          style={[
            styles.footer,
            { opacity: contentOpacity, transform: [{ translateY: contentTranslate }] },
          ]}
        >
          <Button
            title="Get started"
            onPress={() => void handleGetStarted()}
            loading={busy}
            style={styles.button}
          />
          <Pressable
            onPress={handleSignIn}
            accessibilityRole="button"
            accessibilityLabel="Sign in to your account"
            style={({ pressed }) => [styles.signInRow, pressed && styles.pressed]}
          >
            <Text style={styles.signInPrompt}>Already have an account? </Text>
            <Text style={styles.signInLink}>Sign in</Text>
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const createStyles = () => {
  const colors = darkColors;
  const typography = createTypography(colors);

  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.primary[900],
    },
    container: {
      flex: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.lg,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: Spacing.sm,
      minHeight: 48,
    },
    skipButton: {
      paddingVertical: Spacing.xs,
      paddingHorizontal: Spacing.xs,
    },
    skipText: {
      ...typography.label,
      fontSize: 14,
      lineHeight: 20,
      color: colors.text.secondary,
    },
    content: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.lg,
    },
    visualWrap: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.lg,
    },
    copyBlock: {
      alignItems: 'center',
      paddingHorizontal: Spacing.xs,
    },
    headline: {
      ...typography.h1,
      textAlign: 'center',
      maxWidth: 340,
    },
    subheading: {
      ...typography.body,
      fontSize: 15,
      lineHeight: 24,
      textAlign: 'center',
      marginTop: Spacing.sm + 4,
      maxWidth: 340,
      color: colors.text.secondary,
    },
    footer: {
      gap: Spacing.md,
      paddingTop: Spacing.sm,
    },
    button: {
      width: '100%',
    },
    signInRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: Spacing.xs,
    },
    signInPrompt: {
      ...typography.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.text.secondary,
    },
    signInLink: {
      ...typography.link,
      fontSize: 14,
      lineHeight: 20,
      color: colors.secondary[700],
    },
    pressed: {
      opacity: 0.72,
    },
  });
};
