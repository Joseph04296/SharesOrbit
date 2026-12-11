import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowUpDown, Search, X } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState, SectionHeader } from '@/components';
import { PortfolioAllocation } from '@/components/dashboard';
import {
  HoldingRow,
  OrdersPanel,
  PerformanceChart,
  StatGrid,
  TransactionsPanel,
} from '@/components/portfolio';
import { api } from '@/services';
import {
  mockAllocation,
  mockPortfolio,
  mockPortfolioHistory,
  mockPortfolioSummary,
} from '@/services/mockData';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatMwk } from '@/utils/format';
import { PortfolioHolding, PortfolioPeriod } from '@/types';

type SortKey = 'name' | 'value' | 'performance';
type SortDir = 'asc' | 'desc';
type FilterKey = 'all' | 'gainers' | 'losers';
type PortfolioTab = 'holdings' | 'transactions' | 'orders';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'gainers', label: 'Gainers' },
  { key: 'losers', label: 'Losers' },
];

const TABS: { key: PortfolioTab; label: string }[] = [
  { key: 'holdings', label: 'Holdings' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'orders', label: 'Orders' },
];

function holdingGain(h: PortfolioHolding) {
  const value = h.units * h.currentPrice;
  const cost = h.units * h.averageCost;
  const gain = value - cost;
  return { value, gain, gainPct: (gain / cost) * 100 };
}

export default function PortfolioScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('value');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [holdings, setHoldings] = useState(mockPortfolio);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<PortfolioPeriod>('1D');

  const activeTab: PortfolioTab =
    tab === 'transactions' || tab === 'orders' ? tab : 'holdings';

  const selectTab = (next: PortfolioTab) => {
    router.setParams({ tab: next });
  };

  const { totalValue, totalCost, totalGain, totalGainPct } = useMemo(() => {
    let value = 0;
    let cost = 0;
    for (const h of holdings) {
      value += h.units * h.currentPrice;
      cost += h.units * h.averageCost;
    }
    const gain = value - cost;
    return { totalValue: value, totalCost: cost, totalGain: gain, totalGainPct: (gain / cost) * 100 };
  }, [holdings]);

  const visibleHoldings = useMemo(() => {
    let list = holdings.filter(
      (h) =>
        h.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        h.symbol.toLowerCase().includes(query.trim().toLowerCase()),
    );
    if (filter === 'gainers') list = list.filter((h) => holdingGain(h).gain >= 0);
    if (filter === 'losers') list = list.filter((h) => holdingGain(h).gain < 0);
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortKey === 'name') return dir * a.name.localeCompare(b.name);
      if (sortKey === 'performance') return dir * (holdingGain(a).gainPct - holdingGain(b).gainPct);
      return dir * (holdingGain(a).value - holdingGain(b).value);
    });
  }, [query, sortKey, sortDir, filter, holdings]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const nextHoldings = await api.getPortfolio();
      setHoldings(nextHoldings);
    } finally {
      setRefreshing(false);
    }
  };

  const cycleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'name' ? 'asc' : 'desc');
    }
  };

  return (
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
          <Text style={styles.title}>Portfolio</Text>
          <Text style={styles.subtitle}>What you own and how it is performing.</Text>

          <View style={styles.tabsRow}>
            {TABS.map((item) => {
              const selected = activeTab === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => selectTab(item.key)}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.tab,
                    selected && styles.tabActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.tabText, selected && styles.tabTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'holdings' ? (
            <>
              <View style={styles.overviewBlock}>
                <View style={styles.overviewHeader}>
                  <Text style={styles.overviewLabel}>TOTAL PORTFOLIO VALUE</Text>
                </View>
                <Text style={styles.overviewValue}>{formatMwk(totalValue)}</Text>
                <Text
                  style={[
                    styles.overviewChange,
                    { color: totalGain >= 0 ? colors.success.main : colors.error.main },
                  ]}
                >
                  {totalGain >= 0 ? '+' : ''}
                  {formatMwk(totalGain)} ({totalGainPct >= 0 ? '+' : ''}
                  {totalGainPct.toFixed(1)}%) all time
                </Text>
                <View style={styles.chartWrap}>
                  <PerformanceChart
                    history={mockPortfolioHistory}
                    period={period}
                    onPeriodChange={setPeriod}
                  />
                </View>
              </View>

              <PortfolioAllocation allocation={mockAllocation} />

              <Card style={styles.statsCard}>
                <StatGrid
                  items={[
                    { label: 'Total invested', value: formatMwk(totalCost) },
                    { label: 'Current valuation', value: formatMwk(totalValue) },
                    {
                      label: 'Unrealised gain/loss',
                      value: `${totalGain >= 0 ? '+' : ''}${formatMwk(totalGain)}`,
                      tone: totalGain >= 0 ? 'positive' : 'negative',
                    },
                    {
                      label: 'Return',
                      value: `${totalGainPct >= 0 ? '+' : ''}${totalGainPct.toFixed(1)}%`,
                      tone: totalGainPct >= 0 ? 'positive' : 'negative',
                    },
                    { label: 'Available balance', value: formatMwk(mockPortfolioSummary.availableBalance) },
                    { label: 'Currency', value: 'MWK' },
                  ]}
                />
                <Text style={styles.sampleNote}>Illustrative figures — not live account data.</Text>
              </Card>

              <SectionHeader
                title="My holdings"
                style={styles.sectionHeader}
              />

              <View style={styles.searchWrap}>
                <Search size={18} color={colors.text.muted} />
                <TextInput
                  style={styles.searchInput}
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search company or ticker"
                  placeholderTextColor={colors.text.muted}
                  accessibilityLabel="Search holdings"
                />
                {query.length > 0 ? (
                  <Pressable
                    onPress={() => setQuery('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    hitSlop={8}
                    style={({ pressed }) => [styles.searchClear, pressed && styles.pressed]}
                  >
                    <X size={14} color={colors.text.muted} />
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.controlsRow}>
                <View style={styles.chipRow}>
                  {FILTERS.map((f) => (
                    <Pressable
                      key={f.key}
                      onPress={() => setFilter(f.key)}
                      accessibilityRole="button"
                      accessibilityLabel={`Filter ${f.label}`}
                      style={[styles.chip, filter === f.key && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, filter === f.key && styles.chipTextActive]}>{f.label}</Text>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.sortWrap}>
                  <Pressable
                    onPress={() => cycleSort('name')}
                    accessibilityRole="button"
                    accessibilityLabel="Sort by name"
                    style={styles.sortButton}
                  >
                    <Text style={[styles.sortText, sortKey === 'name' && styles.sortTextActive]}>Name</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => cycleSort('value')}
                    accessibilityRole="button"
                    accessibilityLabel="Sort by value"
                    style={styles.sortButton}
                  >
                    <Text style={[styles.sortText, sortKey === 'value' && styles.sortTextActive]}>Value</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => cycleSort('performance')}
                    accessibilityRole="button"
                    accessibilityLabel="Sort by performance"
                    style={styles.sortButton}
                  >
                    <Text style={[styles.sortText, sortKey === 'performance' && styles.sortTextActive]}>Perf.</Text>
                  </Pressable>
                  <ArrowUpDown size={14} color={colors.text.muted} />
                </View>
              </View>

              <Card style={styles.holdingsCard}>
                {visibleHoldings.length === 0 ? (
                  <EmptyState
                    title="No holdings found"
                    message={
                      query
                        ? 'Try a different search term or clear the filters.'
                        : 'Your purchases will appear here once your broker executes them.'
                    }
                  />
                ) : (
                  visibleHoldings.map((h) => (
                    <HoldingRow
                      key={h.id}
                      holding={h}
                      onPress={() =>
                        router.push({ pathname: '/holding/[stockId]', params: { stockId: h.stockId } })
                      }
                    />
                  ))
                )}
              </Card>

              <Text style={styles.footnote}>
                Illustrative data. Actual holdings and valuations will come from
                your broker once the platform is connected.
              </Text>
            </>
          ) : null}

          {activeTab === 'transactions' ? <TransactionsPanel /> : null}
          {activeTab === 'orders' ? <OrdersPanel /> : null}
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
    marginBottom: Spacing.md,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: Radius.full,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.accent.mintSoft,
  },
  tabText: {
    ...typography.label,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.accent.mint,
  },
  pressed: {
    opacity: 0.72,
  },
  overviewBlock: {
    marginBottom: Spacing.lg,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewLabel: {
    ...typography.labelSmall,
    letterSpacing: 0.8,
    color: colors.text.secondary,
  },
  overviewValue: {
    ...typography.valueDisplay,
    fontSize: 32,
    lineHeight: 38,
    marginTop: Spacing.sm,
  },
  overviewChange: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  chartWrap: {
    marginTop: Spacing.lg,
  },
  statsCard: {
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
  },
  sampleNote: {
    ...typography.footnote,
    marginTop: Spacing.sm,
  },
  sectionHeader: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm - 2,
    backgroundColor: colors.surface.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingHorizontal: Spacing.sm + 2,
    height: 48,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.primary,
  },
  searchClear: {
    width: 20,
    height: 20,
    borderRadius: Radius.full,
    backgroundColor: colors.surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm - 2,
  },
  chip: {
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.surface.card,
  },
  chipActive: {
    backgroundColor: colors.secondary[700],
    borderColor: colors.secondary[700],
  },
  chipText: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secondary,
  },
  chipTextActive: {
    color: colors.accent.onMint,
  },
  sortWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  sortButton: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  sortText: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.muted,
  },
  sortTextActive: {
    color: colors.secondary[700],
  },
  holdingsCard: {
    paddingVertical: Spacing.xs,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
  });
