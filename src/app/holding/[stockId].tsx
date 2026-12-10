import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ChevronLeft, ArrowUpRight, ArrowDownLeft, Coins } from 'lucide-react-native';
import { Card, ContentContainer } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { PerformanceChart, StatGrid } from '@/components/portfolio';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import {
  mockPortfolio,
  mockStocks,
  mockHoldingHistory,
  mockDividends,
  mockHoldingTransactions,
  mockInstrumentInfo,
} from '@/services/mockData';

import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatMwk, formatSignedMwk, formatDate } from '@/utils/format';
import { PortfolioPeriod } from '@/types';

export default function HoldingDetailsScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const { stockId } = useLocalSearchParams<{ stockId: string }>();
  const [period, setPeriod] = useState<PortfolioPeriod>('1Y');

  const holding = mockPortfolio.find((h) => h.stockId === stockId);
  const stock = mockStocks.find((s) => s.id === stockId);
  const history = stockId ? mockHoldingHistory[stockId] : undefined;
  const info = stockId ? mockInstrumentInfo[stockId] : undefined;
  const dividends = mockDividends.filter((d) => d.stockId === stockId);
  const transactions = mockHoldingTransactions.filter((t) => t.stockId === stockId);

  if (!holding || !stock || !history || !info) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Holding not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const value = holding.units * holding.currentPrice;
  const cost = holding.units * holding.averageCost;
  const gain = value - cost;
  const gainPct = (gain / cost) * 100;

  const startInstruction = (type: 'buy' | 'sell') => {
    router.push({ pathname: '/trade', params: { type, symbol: stock.symbol } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ContentContainer style={styles.content}>
          <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
        >
          <ChevronLeft size={24} color={colors.text.primary} />
        </Pressable>

        <View style={styles.header}>
          <CompanyLogo name={holding.name} symbol={holding.symbol} size={48} />
          <View style={styles.headerInfo}>
            <Text style={styles.company}>{holding.name}</Text>
            <Text style={styles.ticker}>{holding.symbol} · MSE (Demo)</Text>
          </View>
          <DemoBadge />
        </View>

        <Card style={styles.valueCard}>
          <Text style={styles.valueLabel}>Holding value</Text>
          <Text style={styles.value}>{formatMwk(value)}</Text>
          <Text
            style={[
              styles.gain,
              { color: gain >= 0 ? colors.success.main : colors.error.main },
            ]}
          >
            {gain >= 0 ? '+' : ''}
            {formatMwk(gain)} ({gainPct >= 0 ? '+' : ''}
            {gainPct.toFixed(1)}%) unrealised
          </Text>
          <View style={styles.chartWrap}>
            <PerformanceChart history={history} period={period} onPeriodChange={setPeriod} />
          </View>
        </Card>

        <Card style={styles.statsCard}>
          <StatGrid
            items={[
              { label: 'Units held', value: `${holding.units}` },
              { label: 'Average purchase price', value: formatMwk(holding.averageCost) },
              { label: 'Illustrative market price', value: formatMwk(holding.currentPrice) },
              { label: 'Total invested', value: formatMwk(cost) },
              { label: 'Day change', value: `${stock.change >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%`, tone: stock.change >= 0 ? 'positive' : 'negative' },
              { label: 'Sector', value: info.sector },
            ]}
          />
          <Text style={styles.sampleNote}>{info.description}</Text>
          <Text style={styles.sampleNote}>Illustrative figures — not live market data.</Text>
        </Card>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => startInstruction('buy')}
            accessibilityRole="button"
            accessibilityLabel="Buy instruction"
            style={({ pressed }) => [styles.actionButton, styles.buyButton, pressed && { opacity: 0.85 }]}
          >
            <ArrowUpRight size={18} color={colors.primary[900]} />
            <Text style={[styles.actionText, styles.buyActionText]}>Buy Instruction</Text>
          </Pressable>
          <Pressable
            onPress={() => startInstruction('sell')}
            accessibilityRole="button"
            accessibilityLabel="Sell instruction"
            style={({ pressed }) => [styles.actionButton, styles.sellButton, pressed && { opacity: 0.85 }]}
          >
            <ArrowDownLeft size={18} color={colors.text.inverse} />
            <Text style={styles.actionText}>Sell Instruction</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Purchase history</Text>
        <Card style={styles.listCard}>
          {transactions.length === 0 ? (
            <Text style={styles.emptyList}>No transactions recorded yet.</Text>
          ) : (
            transactions.map((t, index) => (
              <View key={t.id} style={[styles.listRow, index === 0 && styles.listRowFirst]}>
                <View
                  style={[
                    styles.txIcon,
                    { backgroundColor: t.type === 'purchase' ? colors.primary[50] : colors.success.light },
                  ]}
                >
                  {t.type === 'purchase' ? (
                    <ArrowUpRight size={15} color={colors.text.primary} />
                  ) : (
                    <ArrowDownLeft size={15} color={colors.success.main} />
                  )}
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>
                    {t.type === 'purchase' ? 'Purchase' : 'Sale'} · {t.units} units
                  </Text>
                  <Text style={styles.txDate}>{formatDate(t.date)}</Text>
                </View>
                <Text style={styles.txAmount}>
                  {formatSignedMwk(t.type === 'purchase' ? -t.units * t.price : t.units * t.price)}
                </Text>
              </View>
            ))
          )}
        </Card>

        <Text style={styles.sectionTitle}>Dividend history</Text>
        <Card style={styles.listCard}>
          {dividends.length === 0 ? (
            <Text style={styles.emptyList}>No dividends received for this holding yet.</Text>
          ) : (
            dividends.map((d, index) => (
              <View key={d.id} style={[styles.listRow, index === 0 && styles.listRowFirst]}>
                <View style={[styles.txIcon, { backgroundColor: colors.success.light }]}>
                  <Coins size={15} color={colors.success.main} />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>Dividend · {formatMwk(d.perShare)}/share</Text>
                  <Text style={styles.txDate}>{formatDate(d.date)}</Text>
                </View>
                <Text style={[styles.txAmount, { color: colors.success.main }]}>
                  {formatSignedMwk(d.amount)}
                </Text>
              </View>
            ))
          )}
        </Card>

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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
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
  valueCard: {
    padding: Spacing.lg - 4,
  },
  valueLabel: {
    ...typography.label,
    color: colors.text.secondary,
  },
  value: {
    ...typography.valueLarge,
    fontSize: 28,
    lineHeight: 36,
    marginTop: 4,
  },
  gain: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  chartWrap: {
    marginTop: Spacing.md,
  },
  statsCard: {
    paddingVertical: Spacing.md,
  },
  sampleNote: {
    ...typography.caption,
    marginTop: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    height: 48,
    borderRadius: Radius.md,
  },
  buyButton: {
    backgroundColor: colors.accent.mint,
  },
  sellButton: {
    backgroundColor: colors.primary[600],
  },
  actionText: {
    ...typography.button,
    fontSize: 14,
    color: colors.text.inverse,
  },
  buyActionText: {
    color: colors.primary[900],
  },
  sectionTitle: {
    ...typography.sectionTitle,
    fontSize: 17,
    lineHeight: 24,
    marginTop: Spacing.xs,
  },
  listCard: {
    paddingVertical: Spacing.xs,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  listRowFirst: {
    borderTopWidth: 0,
  },
  txIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    ...typography.label,
    color: colors.text.primary,
  },
  txDate: {
    ...typography.footnote,
    marginTop: 2,
  },
  txAmount: {
    ...typography.price,
    fontSize: 13,
    lineHeight: 18,
  },
  emptyList: {
    ...typography.bodySmall,
    color: colors.text.muted,
    paddingVertical: Spacing.md,
    textAlign: 'center',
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