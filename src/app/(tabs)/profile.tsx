import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Bell, ChevronRight, FileText, LogOut, Moon, Smartphone, Sun } from 'lucide-react-native';

import { Card, ContentContainer } from '@/components';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { auth } from '@/services';
import { mockUser } from '@/services/mockData';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { userAvatar } from '@/constants/companyLogos';

export default function ProfileScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors, mode, setMode } = useTheme();
  const router = useRouter();
  const { user } = useCurrentUser();
  const displayUser = user ?? mockUser;

  const themeOptions = [
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'system' as const, label: 'System', icon: Smartphone },
  ];

  const handleSignOut = async () => {
    await auth.signOut();
    router.replace('/login');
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
            <View style={styles.avatarWrap}>
              <Image source={userAvatar} style={styles.avatar} />
            </View>
            <View style={styles.identityInfo}>
              <Text style={styles.name}>{displayUser.fullName}</Text>
              <Text style={styles.email}>{displayUser.email}</Text>
              <Text style={styles.account}>Account {displayUser.accountNumber}</Text>
            </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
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
  account: {
    ...typography.labelSmall,
    marginTop: 4,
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
