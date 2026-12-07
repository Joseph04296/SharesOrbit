import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowUpDown, Search } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState, SectionHeader } from '@/components';
import { DemoBadge, PortfolioAllocation } from '@/components/dashboard';
import {
  HoldingRow,
  OrdersPanel,
  PerformanceChart,
  StatGrid,
  TransactionsPanel,
} from '@/components/portfolio';
import {
  mockAllocation,
  mockPortfolio,
  mockPortfolioHistory,
  mockPortfolioSummary,
} from '@/services/mockData';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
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
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const [period, setPeriod] = useState<PortfolioPeriod>('1Y');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('value');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filter, setFilter] = useState<FilterKey>('all');

  const activeTab: PortfolioTab =
    tab === 'transactions' || tab === 'orders' ? tab : 'holdings';

  const selectTab = (next: PortfolioTab) => {
    router.setParams({ tab: next });
  };

  const { totalValue, totalCost, totalGain, totalGainPct } = useMemo(() => {
    let value = 0;
    let cost = 0;
    for (const h of mockPortfolio) {
      value += h.units * h.currentPrice;
      cost += h.units * h.averageCost;
    }
    const gain = value - cost;
    return { totalValue: value, totalCost: cost, totalGain: gain, totalGainPct: (gain / cost) * 100 };
  }, []);

  const visibleHoldings = useMemo(() => {
    let list = mockPortfolio.filter(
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
  }, [query, sortKey, sortDir, filter]);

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
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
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
              <Card style={styles.overviewCard}>
                <View style={styles.overviewHeader}>
                  <Text style={styles.overviewLabel}>TOTAL PORTFOLIO VALUE</Text>
                  <DemoBadge />
                </View>
                <Text style={styles.overviewValue}>{formatMwk(totalValue)}</Text>
                <Text
                  style={[
                    styles.overviewChange,
                    { color: totalGain >= 0 ? Colors.success.main : Colors.error.main },
                  ]}
                >
                  {totalGain >= 0 ? '+' : ''}
                  {formatMwk(totalGain)} ({totalGainPct >= 0 ? '+' : ''}
                  {totalGainPct.toFixed(1)}%) all time
                </Text>
                <View style={styles.chartWrap}>
                  <PerformanceChart history={mockPortfolioHistory} period={period} onPeriodChange={setPeriod} />
                </View>
              </Card>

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

              <PortfolioAllocation allocation={mockAllocation} />

              <SectionHeader
                title="My holdings"
                right={<DemoBadge />}
                style={styles.sectionHeader}
              />

              <View style={styles.searchWrap}>
                <Search size={18} color={Colors.text.muted} />
                <TextInput
                  style={styles.searchInput}
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search company or ticker"
                  placeholderTextColor={Colors.text.muted}
                  accessibilityLabel="Search holdings"
                />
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
                  <ArrowUpDown size={14} color={Colors.text.muted} />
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
                Illustrative demonstration data. Actual holdings and valuations will come from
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
    fontFamily: FontFamily.semiBold,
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
    marginBottom: Spacing.md,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    backgroundColor: Colors.surface.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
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
    backgroundColor: Colors.accent.mintSoft,
  },
  tabText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  tabTextActive: {
    color: Colors.accent.mint,
  },
  pressed: {
    opacity: 0.72,
  },
  overviewCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    letterSpacing: 0.8,
    color: Colors.text.secondary,
  },
  overviewValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 32,
    lineHeight: 38,
    color: Colors.text.primary,
    marginTop: Spacing.sm,
  },
  overviewChange: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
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
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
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
    backgroundColor: Colors.surface.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
    paddingHorizontal: Spacing.sm + 2,
    height: 48,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: Colors.text.primary,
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
    borderColor: Colors.border.default,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.surface.card,
  },
  chipActive: {
    backgroundColor: Colors.secondary[700],
    borderColor: Colors.secondary[700],
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.text.secondary,
  },
  chipTextActive: {
    color: Colors.primary[900],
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
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: Colors.text.muted,
  },
  sortTextActive: {
    color: Colors.secondary[700],
  },
  holdingsCard: {
    paddingVertical: Spacing.xs,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
});
