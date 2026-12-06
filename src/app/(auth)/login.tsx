import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Link, router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { AuthShell, AuthHeader, AuthInput, AuthPasswordInput, AuthCheckbox } from '@/components/auth';
import { Button } from '@/components';
import { auth, isValidEmail } from '@/services';
import { Colors, Spacing, FontFamily } from '@/constants';

export default function LoginScreen() {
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
          leading={<Mail size={20} color={Colors.text.muted} />}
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

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: Spacing.xl,
  },
  errorBanner: {
    backgroundColor: Colors.error.light,
    borderRadius: 12,
    padding: Spacing.md - 2,
    marginBottom: Spacing.md,
  },
  errorBannerText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.error.dark,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  forgotLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.secondary[700],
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
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.text.secondary,
  },
  footerLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.secondary[700],
  },
});
