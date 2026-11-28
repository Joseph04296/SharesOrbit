import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Link, router } from 'expo-router';
import { Mail, Phone, User } from 'lucide-react-native';
import { AuthShell, AuthHeader, AuthInput, AuthPasswordInput, AuthCheckbox } from '@/components/auth';
import { Button } from '@/components';
import { auth, isValidEmail, isValidMalawiPhone, isStrongPassword } from '@/services';
import { Colors, Spacing, FontFamily } from '@/constants';

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    auth.getCurrentUser().then((user) => {
      if (active && user) router.replace('/home');
    });
    return () => {
      active = false;
    };
  }, []);

  const clearError = (key: keyof FieldErrors) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const handleRegister = async () => {
    const next: FieldErrors = {};
    if (fullName.trim().length < 3) next.fullName = 'Enter your full name.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!isValidMalawiPhone(phone)) {
      next.phone = 'Enter a valid Malawian number.';
    }
    if (!isStrongPassword(password)) {
      next.password = 'At least 8 characters with letters and numbers.';
    }
    if (confirmPassword !== password || !confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!acceptedTerms) next.terms = 'Please accept the terms to continue.';

    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    const result = await auth.register(fullName, email, phone, password);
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
          title="Create your account"
          subtitle="Start investing on the Malawi Stock Exchange in minutes."
        />

        {formError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{formError}</Text>
          </View>
        )}

        <AuthInput
          label="Full name"
          value={fullName}
          onChangeText={(t) => {
            setFullName(t);
            clearError('fullName');
          }}
          placeholder="e.g. Chikondi Banda"
          error={errors.fullName ?? null}
          leading={<User size={20} color={Colors.text.muted} />}
        />

        <AuthInput
          label="Email address"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            clearError('email');
          }}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email ?? null}
          leading={<Mail size={20} color={Colors.text.muted} />}
        />

        <AuthInput
          label="Phone number"
          value={phone}
          onChangeText={(t) => {
            setPhone(t);
            clearError('phone');
          }}
          placeholder="XX XXX XXXX"
          keyboardType="phone-pad"
          error={errors.phone ?? null}
          leading={<Phone size={20} color={Colors.text.muted} />}
          trailing={
            <View style={styles.codeBadge}>
              <Text style={styles.codeText}>+265</Text>
            </View>
          }
        />

        <AuthPasswordInput
          label="Password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            clearError('password');
          }}
          placeholder="At least 8 characters"
          error={errors.password ?? null}
        />

        <AuthPasswordInput
          label="Confirm password"
          value={confirmPassword}
          onChangeText={(t) => {
            setConfirmPassword(t);
            clearError('confirmPassword');
          }}
          placeholder="Repeat your password"
          error={errors.confirmPassword ?? null}
        />

        <View style={styles.termsRow}>
          <AuthCheckbox
            checked={acceptedTerms}
            onToggle={() => {
              setAcceptedTerms((v) => !v);
              clearError('terms');
            }}
            label="I accept the Terms and Conditions"
          />
          {errors.terms ? <Text style={styles.termsError}>{errors.terms}</Text> : null}
        </View>

        <Button title="Create Account" onPress={handleRegister} loading={loading} style={styles.submit} />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Link href="/login" asChild>
            <Text style={styles.footerLink}>Sign In</Text>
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
  codeBadge: {
    backgroundColor: Colors.background.main,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  codeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  termsRow: {
    marginBottom: Spacing.lg,
  },
  termsError: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.error.main,
    marginTop: Spacing.xs,
    marginLeft: 30,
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
