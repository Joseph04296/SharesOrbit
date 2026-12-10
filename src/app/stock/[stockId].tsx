import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ChevronLeft, ArrowUpRight, Star } from 'lucide-react-native';
import { Card, ContentContainer } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { PerformanceChart, StatGrid } from '@/components/portfolio';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import {
  mockStocks,
  mockStockHistories,
  mockInstrumentInfo,
} from '@/services/mockData';
import { watchlistStore } from '@/services/watchlist';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatMwk } from '@/utils/format';
import { PortfolioPeriod } from '@/types';

export default function StockDetailScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const { stockId } = useLocalSearchParams<{ stockId: string }>();
  const [period, setPeriod] = useState<PortfolioPeriod>('3M');
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    if (!stockId) return;
    let active = true;
    watchlistStore.get().then((saved) => {
      if (active) setWatched(saved.includes(stockId));
    });
    return () => {
      active = false;
    };
  }, [stockId]);

  const toggleWatch = async () => {
    if (!stockId) return;
    const next = !watched;
    setWatched(next);
    const saved = await watchlistStore.get();
    const updated = next
      ? Array.from(new Set([...saved, stockId]))
      : saved.filter((id) => id !== stockId);
    await watchlistStore.set(updated);
  };

  const stock = mockStocks.find((s) => s.id === stockId);
  const history = stockId ? mockStockHistories[stockId] : undefined;
  const info = stockId ? mockInstrumentInfo[stockId] : undefined;

  if (!stock || !history || !info) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Company not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const positive = stock.change >= 0;

  const startBuy = () => {
    router.push({ pathname: '/trade', params: { type: 'buy', symbol: stock.symbol } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ContentContainer style={styles.content}>
          <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
          >
            <ChevronLeft size={24} color={colors.text.primary} />
          </Pressable>
          <Pressable
            onPress={() => void toggleWatch()}
            accessibilityRole="button"
            accessibilityLabel={watched ? 'Remove from watchlist' : 'Add to watchlist'}
            style={({ pressed }) => [styles.watchButton, watched && styles.watchButtonActive, pressed && { opacity: 0.6 }]}
          >
            <Star
              size={18}
              color={watched ? colors.secondary[700] : colors.text.muted}
              fill={watched ? colors.secondary[700] : 'transparent'}
            />
          </Pressable>
        </View>

        <View style={styles.header}>
          <CompanyLogo name={stock.name} symbol={stock.symbol} size={48} />
          <View style={styles.headerInfo}>
            <Text style={styles.company}>{stock.name}</Text>
            <Text style={styles.ticker}>{stock.symbol} · {info.sector} · MSE (Demo)</Text>
          </View>
        </View>

        <Card style={styles.priceCard}>
          <View style={styles.priceHeader}>
            <Text style={styles.price}>{formatMwk(stock.price)}</Text>
            <View
              style={[
                styles.changePill,
                { backgroundColor: positive ? colors.success.light : colors.error.light },
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  { color: positive ? colors.success.main : colors.error.main },
                ]}
              >
                {positive ? '+' : ''}
                {formatMwk(stock.change)} ({stock.changePercent >= 0 ? '+' : ''}
                {stock.changePercent.toFixed(2)}%) today
              </Text>
            </View>
            <DemoBadge />
          </View>
          <PerformanceChart history={history} period={period} onPeriodChange={setPeriod} />
        </Card>

        <Card style={styles.statsCard}>
          <StatGrid
            items={[
              { label: 'Illustrative price', value: formatMwk(stock.price) },
              { label: 'Sector', value: info.sector },
            ]}
          />
          <Text style={styles.sampleNote}>{info.description}</Text>
          <Text style={styles.sampleNote}>Illustrative figures — not live market data.</Text>
        </Card>

        <Pressable
          onPress={startBuy}
          accessibilityRole="button"
          accessibilityLabel="Start buy instruction"
          style={({ pressed }) => [styles.buyButton, pressed && { opacity: 0.85 }]}
        >
          <ArrowUpRight size={18} color={colors.primary[900]} />
          <Text style={styles.buyButtonText}>Buy Instruction</Text>
        </Pressable>

          <Text style={styles.footnote}>
            All figures on this screen are illustrative demonstration data.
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
  content: {
    gap: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  watchButtonActive: {
    backgroundColor: colors.accent.mintSoft,
    borderColor: colors.accent.mint,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: colors.accent.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.label,
    color: colors.secondary[700],
  },
  headerInfo: {
    flex: 1,
  },
  company: {
    ...typography.h3,
  },
  ticker: {
    ...typography.bodySmall,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  priceCard: {
    padding: Spacing.lg - 4,
  },
  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
  },
  price: {
    ...typography.valueLarge,
  },
  changePill: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  changeText: {
    ...typography.change,
  },
  statsCard: {
    paddingVertical: Spacing.md,
  },
  sampleNote: {
    ...typography.caption,
    marginTop: Spacing.sm,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: colors.accent.mint,
  },
  buyButtonText: {
    ...typography.button,
    fontSize: 14,
    color: colors.primary[900],
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  missingTitle: {
    ...typography.cardTitle,
    fontSize: 16,
    lineHeight: 22,
  },
  backLink: {
    ...typography.link,
    fontSize: 14,
    color: colors.secondary[700],
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  });