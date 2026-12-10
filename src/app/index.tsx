import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { Button } from '@/components';
import { BrandMark } from '@/components/auth';
import { auth } from '@/services';
import { darkColors, Spacing, createTypography } from '@/constants';
import { useThemeStyles } from '@/theme';

const heroImage = require('../../assets/images/onboarding.jpg');

/**
 * Onboarding always uses the dark brand palette: the hero artwork and the
 * white wordmark are designed for a near-black canvas, so forcing dark here
 * keeps them legible in both app themes.
 */
export default function OnboardingScreen() {
  const styles = useThemeStyles(createStyles);
  const colors = darkColors;
  const handleGetStarted = async () => {
    const user = await auth.getCurrentUser();
    router.push(user ? '/home' : '/register');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <BrandMark height={32} onDark />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.heroWrap}>
            <View style={styles.heroGlow}>
              <LinearGradient
                colors={[colors.accent.mint, colors.accent.cyan, colors.accent.mintSoft]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroRing}
              >
                <View style={styles.heroFrame}>
                  <Image
                    source={heroImage}
                    style={styles.hero}
                    resizeMode="cover"
                    accessible
                    accessibilityLabel="Investor reviewing market performance on a phone"
                  />
                </View>
              </LinearGradient>
            </View>
          </View>

          <Text style={styles.headline}>Invest Smarter, Grow Faster</Text>
          <Text style={styles.subheading}>
            Trade stocks, monitor market trends, and get expert insights, all from a single
            powerful platform
          </Text>
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Get Started" onPress={handleGetStarted} style={styles.button} />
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
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  heroWrap: {
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  heroGlow: {
    padding: 6,
    borderRadius: 38,
    backgroundColor: colors.accent.mintSoft,
    shadowColor: colors.accent.mint,
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  heroRing: {
    borderRadius: 32,
    padding: 2,
  },
  heroFrame: {
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: colors.primary[900],
  },
  hero: {
    width: '100%',
    aspectRatio: 1,
  },
  headline: {
    ...typography.display,
    fontSize: 32,
    lineHeight: 39,
    textAlign: 'center',
  },
  subheading: {
    ...typography.body,
    textAlign: 'center',
    marginTop: Spacing.md,
    maxWidth: 360,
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
    ...typography.bodySmall,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.secondary,
  },
  loginLink: {
    ...typography.link,
    fontSize: 14,
  },
  });
};
