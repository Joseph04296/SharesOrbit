import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { Bell } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState } from '@/components';
import { mockNotifications } from '@/services';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatDate } from '@/utils/format';

export default function NotificationsScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Notifications', headerShown: true }} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ContentContainer>
            <Text style={styles.title}>Notifications</Text>
            <Text style={styles.subtitle}>Important updates from your demo account.</Text>

            <Card style={styles.card}>
              {mockNotifications.length === 0 ? (
                <EmptyState
                  title="No notifications"
                  message="You're all caught up. New updates will appear here."
                />
              ) : (
                mockNotifications.map((notification, index) => (
                  <View
                    key={notification.id}
                    style={[styles.row, index === 0 && styles.rowFirst]}
                  >
                    <View style={[styles.iconWrap, !notification.read && styles.iconUnread]}>
                      <Bell size={16} color={colors.secondary[700]} />
                    </View>
                    <View style={styles.info}>
                      <Text style={styles.rowTitle}>{notification.title}</Text>
                      <Text style={styles.body}>{notification.body}</Text>
                      <Text style={styles.date}>{formatDate(notification.date)}</Text>
                    </View>
                    {!notification.read && <View style={styles.unreadDot} />}
                  </View>
                ))
              )}
            </Card>
          </ContentContainer>
        </ScrollView>
      </SafeAreaView>
    </>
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
  card: {
    paddingVertical: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    backgroundColor: colors.surface.subtle,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
  },
  iconUnread: {
    backgroundColor: colors.accent.mintSoft,
    borderColor: colors.accent.mintBorder,
  },
  info: {
    flex: 1,
  },
  rowTitle: {
    ...typography.label,
    fontSize: 14,
    lineHeight: 20,
  },
  body: {
    ...typography.bodySmall,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  date: {
    ...typography.footnote,
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent.mint,
    marginTop: 6,
    marginLeft: Spacing.sm,
  },
  });
