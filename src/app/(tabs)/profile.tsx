import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, ChevronRight, FileText, LogOut } from 'lucide-react-native';

import { Card, ContentContainer } from '@/components';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { auth } from '@/services';
import { mockUser } from '@/services/mockData';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
import { initials } from '@/utils/format';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const displayUser = user ?? mockUser;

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
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(displayUser.fullName)}</Text>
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
                  <Icon size={18} color={Colors.secondary[700]} />
                </View>
                <Text style={styles.menuLabel}>{label}</Text>
                <ChevronRight size={18} color={Colors.text.muted} />
              </Pressable>
            ))}
          </Card>

          <Pressable
            onPress={handleSignOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
          >
            <LogOut size={18} color={Colors.error.main} />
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.main,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.text.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text.secondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: Colors.text.inverse,
  },
  identityInfo: {
    flex: 1,
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.text.primary,
  },
  email: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  account: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.text.muted,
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
    borderTopColor: Colors.border.light,
  },
  menuRowFirst: {
    borderTopWidth: 0,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mintSoft,
    borderWidth: 1,
    borderColor: Colors.accent.mintBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  menuLabel: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.text.primary,
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface.card,
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: Radius.md,
    minHeight: 52,
  },
  signOutText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.error.main,
  },
  pressed: {
    opacity: 0.7,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
});
