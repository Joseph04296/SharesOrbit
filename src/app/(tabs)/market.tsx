import { useCallback, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';

import { Card, ContentContainer, EmptyState } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { SectorFilterChips, StockRow, StockSearchBar } from '@/components/market';
import { api } from '@/services';
import { mockMarketIndex, mockStocks } from '@/services/mockData';
import { watchlistStore } from '@/services/watchlist';
import { Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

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

  useFocusEffect(
    useCallback(() => {
      let active = true;
      watchlistStore.get().then((saved) => {
        if (active) setWatchlist(saved);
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
    return list;
  }, [query, sector, showWatchlist, watchlist, stocks]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const [nextStocks, savedWatchlist] = await Promise.all([
        api.getStocks(),
        watchlistStore.get(),
      ]);
      setStocks(nextStocks);
      setWatchlist(savedWatchlist);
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
            <StockSearchBar value={query} onChangeText={setQuery} />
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
                  onPress={() =>
                    router.push({ pathname: '/stock/[stockId]', params: { stockId: stock.id } })
                  }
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
