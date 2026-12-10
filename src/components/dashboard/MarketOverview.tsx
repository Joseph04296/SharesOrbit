import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { MarketIndex, Stock } from '@/types';
import { formatMwk } from '@/utils/format';

interface MarketOverviewProps {
  index: MarketIndex;
  watchlist: Stock[];
}

export function MarketOverview({ index, watchlist }: MarketOverviewProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const indexPositive = index.change >= 0;

  return (
    <View style={styles.container}>
      <Card style={styles.indexCard}>
        <View style={styles.indexHeader}>
          <Text style={styles.indexTitle}>{index.name}</Text>
          <DemoBadge />
        </View>
        <View style={styles.indexRow}>
          <Text style={styles.indexValue}>
            {index.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </Text>
          <Text
            style={[
              styles.indexChange,
              { color: indexPositive ? colors.success.main : colors.error.main },
            ]}
          >
            {indexPositive ? '▲' : '▼'} {Math.abs(index.change).toFixed(2)} (
            {indexPositive ? '+' : ''}
            {index.changePercent.toFixed(2)}%)
          </Text>
        </View>
        <Text style={styles.sampleNote}>Sample data — not live market figures</Text>
      </Card>

      <Card style={styles.watchCard}>
        <Text style={styles.watchTitle}>Watchlist</Text>
        {watchlist.slice(0, 4).map((stock, index) => {
          const positive = stock.change >= 0;
          return (
            <Pressable
              key={stock.id}
              onPress={() =>
                router.push({
                  pathname: '/trade',
                  params: { symbol: stock.symbol, type: 'buy' },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Trade ${stock.symbol}`}
              style={({ pressed }) => [
                styles.stockRow,
                index === 0 && styles.stockRowFirst,
                pressed && { opacity: 0.7 },
              ]}
            >
              <View style={styles.stockInfo}>
                <Text style={styles.stockSymbol}>{stock.symbol}</Text>
                <Text style={styles.stockName} numberOfLines={1}>
                  {stock.name}
                </Text>
              </View>
              <View style={styles.stockPriceCol}>
                <Text style={styles.stockPrice}>{formatMwk(stock.price)}</Text>
                <Text
                  style={[
                    styles.stockChange,
                    { color: positive ? colors.success.main : colors.error.main },
                  ]}
                >
                  {positive ? '+' : ''}
                  {stock.changePercent.toFixed(2)}%
                </Text>
              </View>
            </Pressable>
          );
        })}
      </Card>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  indexCard: {
    gap: Spacing.xs,
  },
  indexHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  indexTitle: {
    ...typography.cardTitle,
  },
  indexRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm + 2,
  },
  indexValue: {
    ...typography.valueLarge,
    fontSize: 24,
    lineHeight: 30,
  },
  indexChange: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  sampleNote: {
    ...typography.footnote,
  },
  watchCard: {
    paddingTop: Spacing.md,
  },
  watchTitle: {
    ...typography.sectionTitle,
    marginBottom: Spacing.xs,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  stockRowFirst: {
    borderTopWidth: 0,
  },
  stockInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  stockSymbol: {
    ...typography.valueSmall,
    fontSize: 14,
  },
  stockName: {
    ...typography.caption,
    marginTop: 2,
  },
  stockPriceCol: {
    alignItems: 'flex-end',
  },
  stockPrice: {
    ...typography.price,
  },
  stockChange: {
    ...typography.change,
    marginTop: 2,
  },
  });
