import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell, ChevronRight, FileText, LogOut } from 'lucide-react-native';

import { Card, ContentContainer } from '@/components';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { auth } from '@/services';
import { mockUser } from '@/services/mockData';
import { Colors, Radius, Spacing, Typography } from '@/constants';
import { userAvatar } from '@/constants/companyLogos';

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
    ...Typography.screenTitleCompact,
  },
  subtitle: {
    ...Typography.body,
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
    borderColor: Colors.border.default,
    overflow: 'hidden',
    backgroundColor: Colors.surface.muted,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  identityInfo: {
    flex: 1,
  },
  name: {
    ...Typography.sectionTitle,
    fontSize: 17,
    lineHeight: 24,
  },
  email: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  account: {
    ...Typography.labelSmall,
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
    ...Typography.label,
    fontSize: 15,
    lineHeight: 20,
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
    ...Typography.button,
    color: Colors.error.main,
  },
  pressed: {
    opacity: 0.7,
  },
  footnote: {
    ...Typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
});
