import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { TrendingUp } from 'lucide-react-native';

import { Button } from '@/components';
import { auth } from '@/services';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';

export default function OnboardingScreen() {
  const handleContinue = async () => {
    const user = await auth.getCurrentUser();
    router.push(user ? '/home' : '/login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.brandRow}>
          <View style={styles.logoMark}>
            <TrendingUp size={22} color={Colors.primary[900]} strokeWidth={2.5} />
          </View>
          <Text style={styles.brand}>InvestLink</Text>
        </View>

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>WELCOME TO INVESTLINK</Text>
          <Text style={styles.headline}>Invest in Malawi, with confidence.</Text>
          <Text style={styles.body}>
            Track stocks, manage your portfolio and place trades — all in one simple app.
          </Text>
        </View>

        <View style={styles.footer}>
          <Button title="Continue" onPress={handleContinue} style={styles.button} />
          <Text style={styles.footnote}>Your investments, within reach.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface.white,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  brand: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: Colors.text.primary,
    letterSpacing: -0.3,
  },
  copy: {
    marginTop: Spacing.xl,
  },
  eyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    letterSpacing: 1.2,
    color: Colors.secondary[700],
    marginBottom: Spacing.md,
  },
  headline: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 39,
    color: Colors.text.primary,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  footer: {
    marginTop: Spacing.xl,
  },
  button: {
    marginBottom: Spacing.md,
  },
  footnote: {
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.muted,
  },
});
