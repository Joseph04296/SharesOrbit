import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Bell, ChevronRight } from 'lucide-react-native';

import { ContentContainer, ErrorState, Skeleton } from '@/components/ui';
import { PortfolioSummaryCard } from '@/components/dashboard/PortfolioSummaryCard';
import { MiniSparkline } from '@/components/dashboard/MiniSparkline';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { userAvatar } from '@/constants/companyLogos';
import { useAsyncData } from '@/hooks/useAsyncData';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { dashboardService } from '@/services/dashboard';
import { notificationStore } from '@/services';
import { mockUser, mockStockHistories } from '@/services/mockData';
import { formatMwk } from '@/utils/format';
import type { PortfolioHolding, Stock } from '@/types';

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function buildSparkline(changePercent: number, positive: boolean) {
  // Deterministic fallback shape for holdings without price history. A slow
  // tapered wave avoids the sawtooth look of alternating up/down samples.
  const base = 100;
  const magnitude =
    (positive ? 1 : -1) * Math.max(0.6, Math.min(3.2, Math.abs(changePercent) / 2));
  return [0, 0.12, 0.26, 0.38, 0.52, 0.66, 0.8, 1].map((progress) => {
    const window = Math.sin(Math.PI * progress);
    return base + magnitude * progress + Math.sin(progress * Math.PI * 2.2) * window * magnitude * 0.18;
  });
}

/** The last 24 hours of half-hourly closes, used for the card's 1D trend. */
function intradayValues(stockId?: string) {
  if (!stockId) return undefined;
  const history = mockStockHistories[stockId];
  if (!history || history.length < 2) return undefined;
  return history.slice(-48).map((point) => point.value);
}

function Reveal({
  children,
  delay = 0,
  reduceMotion,
}: {
  children: React.ReactNode;
  delay?: number;
  reduceMotion: boolean;
}) {
  const [opacity] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  const [translateY] = useState(() => new Animated.Value(reduceMotion ? 0 : 14));

  useEffect(() => {
    if (reduceMotion) return;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 420,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, reduceMotion, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

function PortfolioHoldingCard({
  holding,
  price,
  changePercent,
  values,
  onPress,
  reduceMotion,
  width,
}: {
  holding: PortfolioHolding;
  price: number;
  changePercent: number;
  values?: number[];
  onPress: () => void;
  reduceMotion: boolean;
  width: number;
}) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const [scale] = useState(() => new Animated.Value(1));
  const positive = changePercent >= 0;
  const spark = useMemo(
    () => (values && values.length > 1 ? values : buildSparkline(changePercent, positive)),
    [values, changePercent, positive],
  );

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        if (!reduceMotion)
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
      }}
      onPressOut={() => {
        if (!reduceMotion)
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 4 }).start();
      }}
      accessibilityRole="button"
      accessibilityLabel={`Open ${holding.name} holding`}
      style={{ width }}
    >
      <Animated.View style={[styles.holdingCard, { transform: [{ scale }] }]}>
        <View style={styles.holdingTop}>
          <View style={styles.holdingTitleWrap}>
            <Text style={styles.holdingTicker}>{holding.symbol}</Text>
            <Text style={styles.holdingName} numberOfLines={1}>{holding.name}</Text>
          </View>
          <CompanyLogo name={holding.name} symbol={holding.symbol} size={38} />
        </View>

        <Text style={styles.holdingPrice}>{formatMwk(price)}</Text>
        <Text style={[styles.holdingChange, { color: positive ? colors.success.main : colors.error.main }]}>
          {positive ? '+' : ''}
          {changePercent.toFixed(2)}%
        </Text>

        <View style={styles.holdingChartWrap}>
          <MiniSparkline values={spark} width={width} height={64} positive={positive} animate={!reduceMotion} bleed showFill />
        </View>
      </Animated.View>
    </Pressable>
  );
}

function WatchlistRow({ stock, onPress }: { stock: Stock; onPress: () => void }) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const positive = stock.changePercent >= 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${stock.name} market details`}
      style={({ pressed }) => [styles.watchRow, pressed && styles.pressed]}
    >
      <CompanyLogo name={stock.name} symbol={stock.symbol} size={42} />
      <View style={styles.watchInfo}>
        <Text style={styles.watchTicker}>{stock.symbol}</Text>
        <Text style={styles.watchName} numberOfLines={1}>{stock.name}</Text>
      </View>
      <View style={styles.watchPriceCol}>
        <Text style={styles.watchPrice}>{formatMwk(stock.price)}</Text>
        <Text style={[styles.watchChange, { color: positive ? colors.success.main : colors.error.main }]}>
          {positive ? '+' : ''}{stock.changePercent.toFixed(2)}%
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { user } = useCurrentUser();
  const displayUser = user ?? mockUser;
  // Two cards must sit side by side without clipping: split the row width
  // (screen minus the screen gutters) between two cards and their gap.
  const cardWidth = Math.min(
    280,
    Math.floor((screenWidth - Spacing.md * 2 - Spacing.md) / 2),
  );

  const summary = useAsyncData(() => dashboardService.getPortfolioSummary());
  const watchlist = useAsyncData(() => dashboardService.getWatchlist());
  const activities = useAsyncData(() => dashboardService.getActivities());
  const holdings = useAsyncData(() => dashboardService.getHoldings());

  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      notificationStore.unreadCount().then((count) => {
        if (active) setUnreadCount(count);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const loading =
    (summary.loading && !summary.data) ||
    (watchlist.loading && !watchlist.data) ||
    (activities.loading && !activities.data) ||
    (holdings.loading && !holdings.data);
  const error = summary.error || watchlist.error || activities.error || holdings.error;
  const firstName = displayUser.fullName.split(' ')[0] ?? 'Investor';
  const greeting = getGreeting();
  const topHoldings = (holdings.data ?? []).slice(0, 4);
  const stocksById = new Map((watchlist.data ?? []).map((s) => [s.id, s]));

  const handleRetry = () => {
    void summary.refresh();
    void watchlist.refresh();
    void activities.refresh();
    void holdings.refresh();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        summary.refresh(),
        watchlist.refresh(),
        activities.refresh(),
        holdings.refresh(),
      ]);
      setUnreadCount(await notificationStore.unreadCount());
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.scroll, styles.container]}>
          <Skeleton height={28} width="55%" />
          <Skeleton height={140} style={{ marginTop: Spacing.lg }} radius={Radius.lg} />
          <Skeleton height={220} radius={Radius.lg} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !summary.data) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.scroll}>
          <ErrorState message={error ?? 'Something went wrong.'} onRetry={handleRetry} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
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
        <ContentContainer maxWidth={860} style={styles.container}>
          <Reveal delay={0} reduceMotion={reduceMotion}>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Pressable
                  onPress={() => router.push('/profile')}
                  accessibilityRole="button"
                  accessibilityLabel="Open profile"
                  style={({ pressed }) => [styles.avatarWrap, pressed && styles.pressed]}
                >
                  <Image source={userAvatar} style={styles.avatar} />
                </Pressable>
                <View>
                  <Text style={styles.greeting}>{greeting}</Text>
                  <Text style={styles.name}>{firstName}</Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push('/notifications')}
                accessibilityRole="button"
                accessibilityLabel={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Bell size={20} color={colors.text.primary} strokeWidth={1.8} />
                {unreadCount > 0 && <View style={styles.badge} />}
              </Pressable>
            </View>
          </Reveal>

          <Reveal delay={70} reduceMotion={reduceMotion}>
            <PortfolioSummaryCard summary={summary.data} />
          </Reveal>

          <Reveal delay={140} reduceMotion={reduceMotion}>
            <View style={styles.sectionBlock}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>My Portfolio</Text>
                <Pressable
                  onPress={() => router.push('/portfolio')}
                  accessibilityRole="button"
                  accessibilityLabel="View all holdings"
                  style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
                >
                  <Text style={styles.linkText}>View all</Text>
                  <ChevronRight size={16} color={colors.accent.mint} />
                </Pressable>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.holdingsScroll}>
                {topHoldings.map((holding) => {
                  const stock = stocksById.get(holding.stockId);
                  return (
                    <PortfolioHoldingCard
                      key={holding.id}
                      holding={holding}
                      price={stock?.price ?? holding.currentPrice}
                      changePercent={stock?.changePercent ?? 0}
                      values={intradayValues(holding.stockId)}
                      reduceMotion={reduceMotion}
                      width={cardWidth}
                      onPress={() => router.push({ pathname: '/holding/[stockId]', params: { stockId: holding.stockId } })}
                    />
                  );
                })}
              </ScrollView>
            </View>
          </Reveal>

          <Reveal delay={210} reduceMotion={reduceMotion}>
            <View style={styles.sectionBlock}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>My Watchlist</Text>
                <Pressable
                  onPress={() => router.push('/market')}
                  accessibilityRole="button"
                  accessibilityLabel="Manage watchlist"
                  style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
                >
                  <Text style={styles.linkText}>Manage</Text>
                  <ChevronRight size={16} color={colors.accent.mint} />
                </Pressable>
              </View>

              <View>
                {(watchlist.data ?? []).map((stock, index) => (
                  <View key={stock.id}>
                    {index > 0 && <View style={styles.rowDivider} />}
                    <WatchlistRow
                      stock={stock}
                      onPress={() => router.push({ pathname: '/stock/[stockId]', params: { stockId: stock.id } })}
                    />
                  </View>
                ))}
                <Text style={styles.sampleNote}>Sample data — not live market figures.</Text>
              </View>
            </View>
          </Reveal>

          <Text style={styles.footnote}>
            SharesOrbit does not execute trades. All buy and sell instructions are submitted
            to your licensed stockbroker for review and execution.
          </Text>
        </ContentContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background.main },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  container: { gap: Spacing.lg + 2 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md, marginTop: Spacing.xs },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm + 2, flex: 1 },
  avatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border.default,
    overflow: 'hidden',
    backgroundColor: colors.surface.muted,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  greeting: { ...typography.caption, fontSize: 13, lineHeight: 18, color: colors.text.secondary },
  name: { ...typography.h2, marginTop: 1 },
  iconButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surface.card, borderWidth: 1, borderColor: colors.border.default, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.72 },
  badge: { position: 'absolute', top: 11, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent.mint },
  sectionBlock: { gap: Spacing.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  sectionTitle: { ...typography.sectionTitle },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: 4 },
  linkText: { ...typography.link, fontSize: 13, lineHeight: 18 },
  holdingsScroll: { gap: Spacing.md, paddingRight: Spacing.md },
  holdingCard: { backgroundColor: colors.surface.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: colors.border.light, minHeight: 200, overflow: 'hidden' },
  holdingTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  holdingTitleWrap: { flex: 1, paddingRight: Spacing.sm },
  holdingTicker: { ...typography.valueSmall, fontSize: 16, lineHeight: 22 },
  holdingName: { ...typography.caption, marginTop: 2 },
  holdingPrice: { ...typography.valueMedium, marginTop: Spacing.md, paddingHorizontal: Spacing.md },
  holdingChange: { ...typography.change, fontSize: 13, lineHeight: 18, marginTop: 4, paddingHorizontal: Spacing.md },
  holdingChartWrap: { marginTop: 'auto', paddingTop: Spacing.sm },
  watchRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, gap: Spacing.sm + 2 },
  watchInfo: { flex: 1 },
  watchTicker: { ...typography.valueSmall },
  watchName: { ...typography.caption, marginTop: 2 },
  watchPriceCol: { alignItems: 'flex-end', minWidth: 84 },
  watchPrice: { ...typography.price },
  watchChange: { ...typography.change, marginTop: 3 },
  rowDivider: { height: 1, backgroundColor: colors.border.light },
  sampleNote: { ...typography.footnote, paddingTop: Spacing.sm, paddingBottom: Spacing.xs },
  footnote: { ...typography.footnote, textAlign: 'center', paddingHorizontal: Spacing.sm },
  });
