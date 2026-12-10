import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { Bell } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState, ErrorState, Skeleton } from '@/components';
import { notificationStore } from '@/services';
import { useAsyncData } from '@/hooks/useAsyncData';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatDate } from '@/utils/format';
import type { AppNotification } from '@/types';

export default function NotificationsScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const notifications = useAsyncData(() => notificationStore.get());
  const [refreshing, setRefreshing] = useState(false);

  const items = notifications.data ?? [];
  const unreadCount = items.filter((notification) => !notification.read).length;
  const loading = notifications.loading && !notifications.data;

  const handleRefresh = async () => {
    setRefreshing(true);
    await notifications.refresh();
    setRefreshing(false);
  };

  const handleMarkAllRead = async () => {
    await notificationStore.markAllRead();
    await notifications.refresh();
  };

  const handleRead = async (notification: AppNotification) => {
    if (notification.read) return;
    await notificationStore.markRead(notification.id);
    await notifications.refresh();
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Notifications', headerShown: true }} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.accent.mint}
              colors={[colors.accent.mint]}
            />
          }
        >
          <ContentContainer>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Notifications</Text>
              {unreadCount > 0 ? (
                <Pressable
                  onPress={handleMarkAllRead}
                  accessibilityRole="button"
                  accessibilityLabel="Mark all notifications as read"
                  style={({ pressed }) => [styles.markAllButton, pressed && styles.pressed]}
                >
                  <Text style={styles.markAll}>Mark all read</Text>
                </Pressable>
              ) : null}
            </View>
            <Text style={styles.subtitle}>Important updates from your demo account.</Text>

            {loading ? (
              <Card style={styles.card}>
                {[0, 1, 2].map((row) => (
                  <View key={row} style={styles.skeletonRow}>
                    <Skeleton width={34} height={34} radius={Radius.md} />
                    <View style={styles.skeletonInfo}>
                      <Skeleton height={12} width="60%" />
                      <Skeleton height={10} width="90%" style={styles.skeletonLine} />
                      <Skeleton height={9} width="30%" style={styles.skeletonLine} />
                    </View>
                  </View>
                ))}
              </Card>
            ) : notifications.error ? (
              <ErrorState
                message={notifications.error}
                onRetry={() => {
                  void notifications.refresh();
                }}
              />
            ) : (
              <Card style={styles.card}>
                {items.length === 0 ? (
                  <EmptyState
                    title="No notifications"
                    message="You're all caught up. New updates will appear here."
                  />
                ) : (
                  items.map((notification, index) => (
                    <Pressable
                      key={notification.id}
                      onPress={() => handleRead(notification)}
                      accessibilityRole="button"
                      accessibilityLabel={
                        notification.read
                          ? notification.title
                          : `${notification.title}, unread`
                      }
                      style={({ pressed }) => [
                        styles.row,
                        index === 0 && styles.rowFirst,
                        pressed && styles.pressed,
                      ]}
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
                    </Pressable>
                  ))
                )}
              </Card>
            )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...typography.screenTitleCompact,
  },
  markAllButton: {
    paddingVertical: 4,
  },
  markAll: {
    ...typography.link,
    fontSize: 13,
    lineHeight: 18,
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
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 4,
  },
  skeletonInfo: {
    flex: 1,
  },
  skeletonLine: {
    marginTop: 7,
  },
  pressed: {
    opacity: 0.72,
  },
  });
