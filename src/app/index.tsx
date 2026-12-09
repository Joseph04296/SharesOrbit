import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

import { Button } from '@/components';
import { BrandMark } from '@/components/auth';
import { auth } from '@/services';
import { Colors, Spacing, Typography } from '@/constants';

// Swap this for the final onboarding artwork when it is supplied.
const heroImage = require('../../assets/images/logo-glow.png');

export default function OnboardingScreen() {
  const handleGetStarted = async () => {
    const user = await auth.getCurrentUser();
    router.push(user ? '/home' : '/register');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <View style={styles.topBar}>
          <BrandMark height={32} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.heroWrap}>
            <Image
              source={heroImage}
              style={styles.hero}
              resizeMode="contain"
              accessible
              accessibilityLabel="SharesOrbit investing illustration"
            />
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.primary[900],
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
    maxWidth: 320,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  hero: {
    width: '100%',
    height: '100%',
  },
  headline: {
    ...Typography.display,
    fontSize: 32,
    lineHeight: 39,
    textAlign: 'center',
  },
  subheading: {
    ...Typography.body,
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
    ...Typography.bodySmall,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text.secondary,
  },
  loginLink: {
    ...Typography.link,
    fontSize: 14,
  },
});
