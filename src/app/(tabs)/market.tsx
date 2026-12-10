import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';

import { Card, ContentContainer, EmptyState } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { MarketSortChips, SectorFilterChips, StockRow, StockSearchBar } from '@/components/market';
import { api, recentSearchStore } from '@/services';
import { mockMarketIndex, mockStocks } from '@/services/mockData';
import { watchlistStore } from '@/services/watchlist';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import type { Stock } from '@/types';

type SortKey = 'name' | 'price' | 'change';

const SORT_OPTIONS = [
  { key: 'name' as const, label: 'Name' },
  { key: 'price' as const, label: 'Price' },
  { key: 'change' as const, label: 'Change' },
];

function sectorOf(stockId: string): string {
  const map: Record<string, string> = {
    'stk-001': 'Financials',
    'stk-002': 'Consumer Goods',
    'stk-003': 'Tourism',
    'stk-004': 'Financials',
    'stk-005': 'Property',
    'stk-006': 'Consumer Goods',
    'stk-007': 'Financials',
  };
  return map[stockId] ?? 'Other';
}

export default function MarketScreen() {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('All');
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [stocks, setStocks] = useState(mockStocks);
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [recent, setRecent] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      watchlistStore.get().then((saved) => {
        if (active) setWatchlist(saved);
      });
      recentSearchStore.get().then((saved) => {
        if (active) setRecent(saved);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(stocks.map((s) => sectorOf(s.id))))],
    [stocks],
  );

  const visible = useMemo(() => {
    let list = stocks;
    if (showWatchlist) list = list.filter((s) => watchlist.includes(s.id));
    if (sector !== 'All') list = list.filter((s) => sectorOf(s.id) === sector);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q),
      );
    }

    const sorted = [...list];
    if (sortKey === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortKey === 'price') {
      sorted.sort((a, b) => a.price - b.price);
    } else {
      sorted.sort((a, b) => a.changePercent - b.changePercent);
    }
    if (sortDir === 'desc') sorted.reverse();
    return sorted;
  }, [query, sector, showWatchlist, watchlist, stocks, sortKey, sortDir]);

  const handleSelectSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortKey(key);
    setSortDir(key === 'name' ? 'asc' : 'desc');
  };

  const handleOpenStock = (stock: Stock) => {
    void recentSearchStore.add(stock.symbol).then(setRecent);
    router.push({ pathname: '/stock/[stockId]', params: { stockId: stock.id } });
  };

  const handleClearRecent = async () => {
    await recentSearchStore.clear();
    setRecent([]);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [nextStocks, savedWatchlist, savedRecent] = await Promise.all([
        api.getStocks(),
        watchlistStore.get(),
        recentSearchStore.get(),
      ]);
      setStocks(nextStocks);
      setWatchlist(savedWatchlist);
      setRecent(savedRecent);
    } finally {
      setRefreshing(false);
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
          <View style={styles.headerRow}>
            <Text style={styles.title}>Market Watch</Text>
            <DemoBadge />
          </View>
          <Text style={styles.subtitle}>
            Explore companies listed on the Malawi Stock Exchange.
          </Text>

          <Card style={styles.indexCard}>
            <View style={styles.indexHeaderRow}>
              <Text style={styles.indexName}>{mockMarketIndex.name}</Text>
              <Text
                style={[
                  styles.indexChange,
                  { color: mockMarketIndex.change >= 0 ? colors.success.main : colors.error.main },
                ]}
              >
                {mockMarketIndex.change >= 0 ? '▲' : '▼'}{' '}
                {Math.abs(mockMarketIndex.changePercent).toFixed(2)}%
              </Text>
            </View>
            <Text style={styles.indexValue}>
              {mockMarketIndex.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </Text>
            <Text style={styles.sampleNote}>Illustrative index — not live market data.</Text>
          </Card>

          <View style={styles.controls}>
            <StockSearchBar value={query} onChangeText={setQuery} onClear={() => setQuery('')} />

            {query.trim().length === 0 && recent.length > 0 ? (
              <View style={styles.recentWrap}>
                <View style={styles.recentHeader}>
                  <Text style={styles.recentLabel}>Recent searches</Text>
                  <Pressable
                    onPress={handleClearRecent}
                    accessibilityRole="button"
                    accessibilityLabel="Clear recent searches"
                    hitSlop={6}
                  >
                    <Text style={styles.recentClear}>Clear</Text>
                  </Pressable>
                </View>
                <View style={styles.recentChips}>
                  {recent.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => setQuery(term)}
                      accessibilityRole="button"
                      accessibilityLabel={`Search ${term}`}
                      style={({ pressed }) => [styles.recentChip, pressed && styles.pressed]}
                    >
                      <Text style={styles.recentChipText}>{term}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            <MarketSortChips
              options={SORT_OPTIONS}
              active={sortKey}
              direction={sortDir}
              onSelect={handleSelectSort}
            />

            <SectorFilterChips sectors={sectors} active={sector} onSelect={setSector} />
            <View style={styles.toggleRow}>
              <Pressable
                onPress={() => setShowWatchlist(false)}
                accessibilityRole="button"
                accessibilityLabel="Show all companies"
                style={styles.toggleButton}
              >
                <Text style={[styles.toggle, !showWatchlist && styles.toggleActive]}>
                  All companies
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setShowWatchlist(true)}
                accessibilityRole="button"
                accessibilityLabel="Show watchlist"
                style={styles.toggleButton}
              >
                <Text style={[styles.toggle, showWatchlist && styles.toggleActive]}>
                  My watchlist ({watchlist.length})
                </Text>
              </Pressable>
            </View>
          </View>

          <Card style={styles.listCard}>
            {visible.length === 0 ? (
              <EmptyState
                title="Nothing here yet"
                message={
                  showWatchlist
                    ? 'Open a company and tap the star to add it to your watchlist.'
                    : 'Try a different search or sector filter.'
                }
              />
            ) : (
              visible.map((stock) => (
                <StockRow
                  key={stock.id}
                  stock={stock}
                  onPress={() => handleOpenStock(stock)}
                />
              ))
            )}
          </Card>

          <Text style={styles.footnote}>
            All prices and market figures on this screen are illustrative demonstration data
            and do not represent live Malawi Stock Exchange information.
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  indexCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  indexHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  indexName: {
    ...typography.cardTitle,
  },
  indexChange: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  indexValue: {
    ...typography.valueLarge,
    fontSize: 28,
    lineHeight: 34,
    marginTop: 4,
  },
  sampleNote: {
    ...typography.footnote,
    marginTop: 4,
  },
  controls: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  recentWrap: {
    gap: Spacing.sm - 2,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recentLabel: {
    ...typography.labelSmall,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.muted,
  },
  recentClear: {
    ...typography.link,
    fontSize: 12,
    lineHeight: 16,
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentChip: {
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.surface.subtle,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  recentChipText: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secondary,
  },
  pressed: {
    opacity: 0.7,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  toggleButton: {
    paddingVertical: 4,
  },
  toggle: {
    ...typography.label,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.muted,
  },
  toggleActive: {
    ...typography.label,
    fontSize: 14,
    lineHeight: 20,
    color: colors.secondary[700],
  },
  listCard: {
    paddingVertical: Spacing.xs,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
    marginTop: Spacing.lg,
  },
  });
