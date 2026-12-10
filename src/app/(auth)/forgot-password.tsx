import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { Mail, CheckCircle2 } from 'lucide-react-native';
import { AuthShell, AuthHeader, AuthInput } from '@/components/auth';
import { Button, Card } from '@/components';
import { auth, isValidEmail } from '@/services';
import { Spacing, Radius } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

export default function ForgotPasswordScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const handleSend = async () => {
    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);
    setFormError(null);
    setLoading(true);
    const result = await auth.requestPasswordReset(email);
    setLoading(false);
    if (result.success) {
      setSent(result.message);
    } else {
      setFormError(result.message);
    }
  };

  return (
    <AuthShell>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AuthHeader
          title="Reset your password"
          subtitle="Enter the email linked to your SharesOrbit account and we will send you instructions to set a new password."
        />

        {sent ? (
          <Card style={styles.successCard}>
            <CheckCircle2 size={40} color={colors.success.main} />
            <Text style={styles.successTitle}>Check your inbox</Text>
            <Text style={styles.successText}>{sent}</Text>
          </Card>
        ) : (
          <>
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
                setFormError(null);
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={emailError}
              leading={<Mail size={20} color={colors.text.muted} />}
            />

            <Button title="Send Reset Instructions" onPress={handleSend} loading={loading} style={styles.submit} />
          </>
        )}

        <Link href="/login" asChild>
          <Text style={styles.backLink} accessibilityRole="button">
            Back to Login
          </Text>
        </Link>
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
  successCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  successTitle: {
    ...typography.sectionTitle,
    marginTop: Spacing.md,
  },
  successText: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 21,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  submit: {
    marginTop: Spacing.sm,
  },
  backLink: {
    textAlign: 'center',
    ...typography.link,
    fontSize: 14,
    color: colors.secondary[700],
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
  },
  });
