import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Link, router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import {
  AuthShell,
  AuthHeader,
  AuthInput,
  AuthPasswordInput,
  AuthCheckbox,
  SocialAuthButtons,
} from '@/components/auth';
import type { SocialProvider } from '@/components/auth';
import { Button } from '@/components';
import { auth, isValidEmail } from '@/services';
import { Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

export default function LoginScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    auth.getRememberedEmail().then((savedEmail) => {
      if (active && savedEmail) setEmail(savedEmail);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    auth.getCurrentUser().then((user) => {
      if (active && user) router.replace('/home');
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSignIn = async () => {
    const nextEmailError = !isValidEmail(email) ? 'Enter a valid email address.' : null;
    const nextPasswordError = !password ? 'Enter your password.' : null;
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);
    if (nextEmailError || nextPasswordError) return;

    setLoading(true);
    const result = await auth.signIn(email, password, rememberMe);
    setLoading(false);

    if (result.success) {
      router.replace('/home');
    } else {
      setFormError(result.message);
    }
  };

  const handleSocialUnavailable = (provider: SocialProvider) => {
    setFormError(
      `${provider} sign-in is not connected yet. Please use your email and password for now.`
    );
  };

  return (
    <AuthShell>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AuthHeader
          title="Welcome back"
          subtitle="Sign in to continue managing your investments."
        />

        {formError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{formError}</Text>
          </View>
        )}

        <AuthInput
          label="Email address"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setEmailError(null);
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={emailError}
          leading={<Mail size={20} color={colors.text.muted} />}
        />

        <AuthPasswordInput
          label="Password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setPasswordError(null);
          }}
          placeholder="Your password"
          error={passwordError}
        />

        <View style={styles.row}>
          <AuthCheckbox checked={rememberMe} onToggle={() => setRememberMe((v) => !v)} label="Remember me" />
          <Link href="/forgot-password" asChild>
            <Pressable accessibilityRole="button">
              <Text style={styles.forgotLink}>Forgot password?</Text>
            </Pressable>
          </Link>
        </View>

        <Button title="Sign In" onPress={handleSignIn} loading={loading} style={styles.submit} />

        <SocialAuthButtons onUnavailable={handleSocialUnavailable} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to SharesOrbit? </Text>
          <Link href="/register" asChild>
            <Text style={styles.footerLink}>Create an account</Text>
          </Link>
        </View>
      </ScrollView>
    </AuthShell>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  scroll: {
    paddingBottom: Spacing.xl,
  },
  errorBanner: {
    backgroundColor: colors.error.light,
    borderRadius: 12,
    padding: Spacing.md - 2,
    marginBottom: Spacing.md,
  },
  errorBannerText: {
    ...typography.bodySmall,
    color: colors.error.dark,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  forgotLink: {
    ...typography.link,
    fontSize: 13,
    color: colors.secondary[700],
  },
  submit: {
    marginTop: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    ...typography.bodySmall,
    fontSize: 14,
    lineHeight: 20,
  },
  footerLink: {
    ...typography.link,
  },
  });
