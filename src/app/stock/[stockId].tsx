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
import { Colors, Radius, Spacing, FontFamily } from '@/constants';
import { formatMwk } from '@/utils/format';
import { PortfolioPeriod } from '@/types';

export default function StockDetailScreen() {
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
            <ChevronLeft size={24} color={Colors.text.primary} />
          </Pressable>
          <Pressable
            onPress={() => void toggleWatch()}
            accessibilityRole="button"
            accessibilityLabel={watched ? 'Remove from watchlist' : 'Add to watchlist'}
            style={({ pressed }) => [styles.watchButton, watched && styles.watchButtonActive, pressed && { opacity: 0.6 }]}
          >
            <Star
              size={18}
              color={watched ? Colors.secondary[700] : Colors.text.muted}
              fill={watched ? Colors.secondary[700] : 'transparent'}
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
                { backgroundColor: positive ? Colors.success.light : Colors.error.light },
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  { color: positive ? Colors.success.main : Colors.error.main },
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
          <ArrowUpRight size={18} color={Colors.primary[900]} />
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
    backgroundColor: Colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  watchButtonActive: {
    backgroundColor: Colors.accent.mintSoft,
    borderColor: Colors.accent.mint,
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
    backgroundColor: Colors.accent.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.secondary[700],
  },
  headerInfo: {
    flex: 1,
  },
  company: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text.primary,
  },
  ticker: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.muted,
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
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: Colors.text.primary,
  },
  changePill: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  changeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  statsCard: {
    paddingVertical: Spacing.md,
  },
  sampleNote: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.text.muted,
    marginTop: Spacing.sm,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mint,
  },
  buyButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary[900],
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  missingTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.text.primary,
  },
  backLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.secondary[700],
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
});