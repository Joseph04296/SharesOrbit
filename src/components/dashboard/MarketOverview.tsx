import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Colors, Spacing, Typography } from '@/constants';
import { MarketIndex, Stock } from '@/types';
import { formatMwk } from '@/utils/format';

interface MarketOverviewProps {
  index: MarketIndex;
  watchlist: Stock[];
}

export function MarketOverview({ index, watchlist }: MarketOverviewProps) {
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
              { color: indexPositive ? Colors.success.main : Colors.error.main },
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
        {watchlist.slice(0, 4).map((stock) => {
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
              style={({ pressed }) => [styles.stockRow, pressed && { opacity: 0.7 }]}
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
                    { color: positive ? Colors.success.main : Colors.error.main },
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

const styles = StyleSheet.create({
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
    ...Typography.cardTitle,
  },
  indexRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm + 2,
  },
  indexValue: {
    ...Typography.valueLarge,
    fontSize: 24,
    lineHeight: 30,
  },
  indexChange: {
    ...Typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  sampleNote: {
    ...Typography.footnote,
  },
  watchCard: {
    paddingTop: Spacing.md,
  },
  watchTitle: {
    ...Typography.sectionTitle,
    marginBottom: Spacing.xs,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  stockInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  stockSymbol: {
    ...Typography.valueSmall,
    fontSize: 14,
  },
  stockName: {
    ...Typography.caption,
    marginTop: 2,
  },
  stockPriceCol: {
    alignItems: 'flex-end',
  },
  stockPrice: {
    ...Typography.price,
  },
  stockChange: {
    ...Typography.change,
    marginTop: 2,
  },
});
