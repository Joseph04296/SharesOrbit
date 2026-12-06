import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Button } from '@/components';
import { auth } from '@/services';
import { Colors, FontFamily, Spacing } from '@/constants';

const logo = require('../../assets/images/white SharesOrbit Fintech Orbit Logo.png');

export default function OnboardingScreen() {
  const handleGetStarted = async () => {
    const user = await auth.getCurrentUser();
    router.push(user ? '/home' : '/register');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.topCopy}>
          <Text style={styles.headline}>Invest in your future, one share at a time</Text>
        </View>

        <View style={styles.logoWrap}>
          <Image
            source={logo}
            style={styles.logo}
            resizeMode="contain"
            accessible
            accessibilityLabel="SharesOrbit logo"
          />
        </View>

        <View style={styles.footer}>
          <Button
            title="Let's get started"
            onPress={handleGetStarted}
            style={styles.button}
          />
          <Pressable
            onPress={() => router.push('/login')}
            accessibilityRole="button"
            accessibilityLabel="Log in to your account"
            style={({ pressed }) => [styles.loginRow, pressed && styles.pressed]}
          >
            <Text style={styles.loginPrompt}>Already have an account? </Text>
            <Text style={styles.loginLink}>Login</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.primary[900],
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  topCopy: {
    paddingTop: Spacing.lg,
  },
  headline: {
    fontFamily: FontFamily.medium,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.4,
    color: Colors.text.inverse,
    textAlign: 'center',
  },
  logoWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  logo: {
    width: '82%',
    maxWidth: 340,
    height: 160,
  },
  footer: {
    gap: Spacing.md,
  },
  button: {
    width: '100%',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  pressed: {
    opacity: 0.75,
  },
  loginPrompt: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: 'rgba(255,255,255,0.72)',
  },
  loginLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.accent.mint,
  },
});
