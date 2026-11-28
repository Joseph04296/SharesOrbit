import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';

import { ContentContainer, ErrorState, SectionHeader, Skeleton } from '@/components/ui';
import {
  DemoBadge,
  MarketOverview,
  PortfolioAllocation,
  PortfolioSummaryCard,
  QuickActions,
  RecentActivity,
} from '@/components/dashboard';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { dashboardService } from '@/services/dashboard';
import { mockAllocation, mockNotifications, mockUser } from '@/services/mockData';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
import { greeting, initials } from '@/utils/format';

function DashboardSkeleton() {
  return (
    <View style={styles.skeletonWrap}>
      <Skeleton height={140} radius={Radius.lg} />
      <View style={styles.skeletonRow}>
        <Skeleton height={88} style={styles.skeletonFlex} radius={Radius.lg} />
        <Skeleton height={88} style={styles.skeletonFlex} radius={Radius.lg} />
        <Skeleton height={88} style={styles.skeletonFlex} radius={Radius.lg} />
      </View>
      <Skeleton height={180} radius={Radius.lg} />
      <Skeleton height={160} radius={Radius.lg} />
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const displayUser = user ?? mockUser;
  const summary = useAsyncData(() => dashboardService.getPortfolioSummary());
  const marketIndex = useAsyncData(() => dashboardService.getMarketIndex());
  const watchlist = useAsyncData(() => dashboardService.getWatchlist());
  const activities = useAsyncData(() => dashboardService.getActivities());

  const unreadCount = mockNotifications.filter((n) => !n.read).length;
  const loading =
    summary.loading || marketIndex.loading || watchlist.loading || activities.loading;
  const error = summary.error || marketIndex.error || watchlist.error || activities.error;

  const handleRetry = () => {
    void summary.refresh();
    void marketIndex.refresh();
    void watchlist.refresh();
    void activities.refresh();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greeting}>{greeting()},</Text>
              <Text style={styles.name}>{displayUser.fullName}</Text>
            </View>
            <View style={styles.headerRight}>
              <Pressable
                onPress={() => router.push('/notifications')}
                accessibilityLabel="Notifications"
                accessibilityRole="button"
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Bell size={22} color={Colors.text.primary} />
                {unreadCount > 0 && <View style={styles.badge} />}
              </Pressable>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials(displayUser.fullName)}</Text>
              </View>
            </View>
          </View>

          {error ? (
            <ErrorState message={error} onRetry={handleRetry} />
          ) : loading || !summary.data || !marketIndex.data || !watchlist.data || !activities.data ? (
            <DashboardSkeleton />
          ) : (
            <>
              <PortfolioSummaryCard summary={summary.data} />
              <QuickActions />
              <SectionHeader
                title="Market overview"
                right={<DemoBadge />}
                style={styles.sectionHeader}
              />
              <MarketOverview index={marketIndex.data} watchlist={watchlist.data} />
              <Pressable
                onPress={() => router.push('/market')}
                accessibilityRole="button"
                accessibilityLabel="View all companies in Market Watch"
                style={({ pressed }) => [styles.viewAllWrap, pressed && styles.pressed]}
              >
                <Text style={styles.viewAllLink}>View all companies →</Text>
              </Pressable>
              <PortfolioAllocation allocation={mockAllocation} />
              <RecentActivity activities={activities.data} />
              <Text style={styles.footnote}>
                All figures on this dashboard are illustrative demonstration data and do not
                represent live market information or your actual holdings.
              </Text>
            </>
          )}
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
  container: {
    gap: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.text.secondary,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    lineHeight: 28,
    color: Colors.text.primary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface.card,
    borderWidth: 1,
    borderColor: Colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  badge: {
    position: 'absolute',
    top: 11,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error.main,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.inverse,
  },
  sectionHeader: {
    marginBottom: -Spacing.sm,
  },
  viewAllWrap: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.sm,
  },
  viewAllLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.secondary[700],
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  skeletonWrap: {
    gap: Spacing.md,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  skeletonFlex: {
    flex: 1,
  },
});
