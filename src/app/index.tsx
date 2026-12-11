import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ChartLine, Coins, ShieldCheck } from 'lucide-react-native';

import { Button } from '@/components';
import { BrandMark } from '@/components/auth';
import { auth } from '@/services';
import { darkColors, Spacing, createTypography } from '@/constants';
import { useThemeStyles } from '@/theme';

const heroImage = require('../../assets/images/onboarding.jpg');

/**
 * What the hero promises, in the product's own words: real exchange data,
 * broker-executed instructions, and everything priced in kwacha.
 */
const HERO_FACTS = [
  { icon: ChartLine, label: 'MSE market data' },
  { icon: ShieldCheck, label: 'Broker executed' },
  { icon: Coins, label: 'Priced in MWK' },
] as const;

/**
 * Onboarding always uses the dark brand palette: the hero artwork and the
 * white wordmark are designed for a near-black canvas, so forcing dark here
 * keeps them legible in both app themes.
 */
export default function OnboardingScreen() {
  const styles = useThemeStyles(createStyles);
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
            <View style={styles.heroCard}>
              <Image
                source={heroImage}
                style={styles.hero}
                resizeMode="cover"
                accessible
                accessibilityLabel="Investor reviewing market performance on a phone"
              />
              <View style={styles.heroFacts}>
                {HERO_FACTS.map((fact, index) => {
                  const Icon = fact.icon;
                  return (
                    <View
                      key={fact.label}
                      style={[styles.heroFact, index > 0 && styles.heroFactDivider]}
                    >
                      <Icon size={16} color={darkColors.accent.mint} strokeWidth={1.8} />
                      <Text style={styles.heroFactLabel}>{fact.label}</Text>
                    </View>
                  );
                })}
              </View>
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
      paddingTop: Spacing.md,
      paddingBottom: Spacing.lg,
    },
    heroWrap: {
      width: '100%',
      maxWidth: 320,
      alignSelf: 'center',
      marginBottom: Spacing.lg,
    },
    heroCard: {
      borderRadius: 20,
      overflow: 'hidden',
      backgroundColor: colors.surface.subtle,
      borderWidth: 1,
      borderColor: colors.border.light,
    },
    hero: {
      width: '100%',
      height: 232,
    },
    heroFacts: {
      flexDirection: 'row',
      alignItems: 'stretch',
      paddingVertical: Spacing.sm + 2,
    },
    heroFact: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: Spacing.xs + 2,
      paddingHorizontal: Spacing.xs,
    },
    heroFactDivider: {
      borderLeftWidth: 1,
      borderLeftColor: colors.border.light,
    },
    heroFactLabel: {
      ...typography.labelSmall,
      fontSize: 11,
      lineHeight: 14,
      letterSpacing: 0.2,
      textAlign: 'center',
      color: colors.text.secondary,
    },
    headline: {
      ...typography.h1,
      textAlign: 'center',
      maxWidth: 320,
    },
    subheading: {
      ...typography.body,
      textAlign: 'center',
      marginTop: Spacing.sm + 2,
      maxWidth: 340,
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
      ...typography.body,
      color: colors.text.secondary,
    },
    loginLink: {
      ...typography.link,
      fontSize: 14,
    },
  });
};
