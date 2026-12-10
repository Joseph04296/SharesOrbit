import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Bell, ChevronRight, FileText, LogOut, Moon, Pencil, Smartphone, Sun } from 'lucide-react-native';

import { Button, Card, ContentContainer } from '@/components';
import { AuthInput } from '@/components/auth';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { auth, isValidMalawiPhone } from '@/services';
import { mockUser } from '@/services/mockData';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { userAvatar } from '@/constants/companyLogos';

export default function ProfileScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors, mode, setMode } = useTheme();
  const router = useRouter();
  const { user, refresh } = useCurrentUser();
  const displayUser = user ?? mockUser;

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const themeOptions = [
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'system' as const, label: 'System', icon: Smartphone },
  ];

  const handleSignOut = async () => {
    await auth.signOut();
    router.replace('/login');
  };

  const startEditing = () => {
    setNameDraft(displayUser.fullName);
    setPhoneDraft(displayUser.phone ?? '');
    setFormError(null);
    setEditing(true);
    void Haptics.selectionAsync().catch(() => {});
  };

  const cancelEditing = () => {
    setEditing(false);
    setFormError(null);
  };

  const saveProfile = async () => {
    const name = nameDraft.trim();
    const phone = phoneDraft.trim();

    if (!name) {
      setFormError('Please enter your full name.');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    if (phone && !isValidMalawiPhone(phone)) {
      setFormError('Enter a valid Malawi phone number, e.g. 0991 234 567.');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }

    setSaving(true);
    try {
      const result = await auth.updateProfile(name, phone);
      if (!result.success) {
        setFormError(result.message);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        return;
      }
      await refresh();
      setEditing(false);
      setFormError(null);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } finally {
      setSaving(false);
    }
  };

  const items = [
    { label: 'Statements', icon: FileText, href: '/statements' as const },
    { label: 'Notifications', icon: Bell, href: '/notifications' as const },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ContentContainer>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Your account details and settings.</Text>

          <Card style={styles.identityCard}>
            <View style={styles.identityTop}>
              <View style={styles.avatarWrap}>
                <Image source={userAvatar} style={styles.avatar} />
              </View>
              <View style={styles.identityInfo}>
                <Text style={styles.name}>{displayUser.fullName}</Text>
                <Text style={styles.email}>{displayUser.email}</Text>
                {displayUser.phone ? (
                  <Text style={styles.phone}>{displayUser.phone}</Text>
                ) : null}
                <Text style={styles.account}>Account {displayUser.accountNumber}</Text>
              </View>
              {!editing ? (
                <Pressable
                  onPress={startEditing}
                  accessibilityRole="button"
                  accessibilityLabel="Edit profile"
                  hitSlop={8}
                  style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
                >
                  <Pencil size={16} color={colors.secondary[700]} />
                </Pressable>
              ) : null}
            </View>

            {editing ? (
              <View style={styles.editForm}>
                <AuthInput
                  label="Full name"
                  value={nameDraft}
                  onChangeText={(text) => {
                    setNameDraft(text);
                    setFormError(null);
                  }}
                  placeholder="Your full name"
                  autoCapitalize="words"
                />
                <AuthInput
                  label="Phone number (optional)"
                  value={phoneDraft}
                  onChangeText={(text) => {
                    setPhoneDraft(text);
                    setFormError(null);
                  }}
                  placeholder="0991 234 567"
                  keyboardType="phone-pad"
                />
                {formError ? <Text style={styles.formError}>{formError}</Text> : null}
                <View style={styles.editActions}>
                  <Button
                    title="Cancel"
                    variant="secondary"
                    onPress={cancelEditing}
                    disabled={saving}
                    style={styles.editAction}
                  />
                  <Button
                    title="Save changes"
                    onPress={saveProfile}
                    loading={saving}
                    style={styles.editAction}
                  />
                </View>
              </View>
            ) : null}
          </Card>

          <Card style={styles.menuCard}>
            {items.map(({ label, icon: Icon, href }, index) => (
              <Pressable
                key={label}
                onPress={() => router.push(href)}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={({ pressed }) => [
                  styles.menuRow,
                  index === 0 && styles.menuRowFirst,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.menuIcon}>
                  <Icon size={18} color={colors.secondary[700]} />
                </View>
                <Text style={styles.menuLabel}>{label}</Text>
                <ChevronRight size={18} color={colors.text.muted} />
              </Pressable>
            ))}
          </Card>

          <Card style={styles.appearanceCard}>
            <Text style={styles.appearanceTitle}>Appearance</Text>
            <Text style={styles.appearanceHint}>
              Choose how SharesOrbit looks on this device.
            </Text>
            <View style={styles.themeRow}>
              {themeOptions.map(({ value, label, icon: Icon }) => {
                const active = mode === value;
                return (
                  <Pressable
                    key={value}
                    onPress={() => {
                      void Haptics.selectionAsync().catch(() => {});
                      setMode(value);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`${label} theme`}
                    style={({ pressed }) => [
                      styles.themeOption,
                      active && styles.themeOptionActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Icon size={20} color={active ? colors.accent.mint : colors.text.muted} />
                    <Text style={[styles.themeLabel, active && styles.themeLabelActive]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Pressable
            onPress={handleSignOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
          >
            <LogOut size={18} color={colors.error.main} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>

          <Text style={styles.footnote}>
            Demonstration account. Account details are sample data only.
          </Text>
        </ContentContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.main,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  title: {
    ...typography.screenTitleCompact,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  identityCard: {
    marginBottom: Spacing.md,
  },
  identityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border.default,
    overflow: 'hidden',
    backgroundColor: colors.surface.muted,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  identityInfo: {
    flex: 1,
  },
  name: {
    ...typography.sectionTitle,
    fontSize: 17,
    lineHeight: 24,
  },
  email: {
    ...typography.bodySmall,
    marginTop: 2,
  },
  phone: {
    ...typography.bodySmall,
    marginTop: 2,
  },
  account: {
    ...typography.labelSmall,
    marginTop: 4,
  },
  editButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editForm: {
    marginTop: Spacing.md,
  },
  formError: {
    ...typography.caption,
    color: colors.error.main,
    marginTop: -Spacing.xs,
    marginBottom: Spacing.sm,
  },
  editActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  editAction: {
    flex: 1,
  },
  menuCard: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  menuRowFirst: {
    borderTopWidth: 0,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: colors.accent.mintSoft,
    borderWidth: 1,
    borderColor: colors.accent.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  menuLabel: {
    flex: 1,
    ...typography.label,
    fontSize: 15,
    lineHeight: 20,
  },
  appearanceCard: {
    marginBottom: Spacing.md,
  },
  appearanceTitle: {
    ...typography.sectionTitle,
    fontSize: 16,
    lineHeight: 22,
  },
  appearanceHint: {
    ...typography.caption,
    marginTop: 2,
    marginBottom: Spacing.sm + 2,
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.subtle,
  },
  themeOptionActive: {
    backgroundColor: colors.accent.mintSoft,
    borderColor: colors.accent.mintBorder,
  },
  themeLabel: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.muted,
  },
  themeLabelActive: {
    color: colors.accent.mint,
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: Radius.md,
    minHeight: 52,
  },
  signOutText: {
    ...typography.button,
    color: colors.error.main,
  },
  pressed: {
    opacity: 0.7,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
  });
