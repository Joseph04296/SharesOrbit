import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components';
import { CompanyLogo } from '@/components/ui';
import { mockStocks, mockTransactions } from '@/services';
import { Colors, FontFamily, Spacing } from '@/constants';
import { formatDate, formatMwk } from '@/utils/format';
import type { Transaction } from '@/types';

function stockName(symbol: string): string {
  return mockStocks.find((stock) => stock.symbol === symbol)?.name ?? symbol;
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const name = stockName(transaction.symbol);
  const isBuy = transaction.type === 'buy';

  return (
    <View style={styles.row}>
      <CompanyLogo name={name} symbol={transaction.symbol} size={40} />
      <View style={styles.info}>
        <Text style={styles.type}>
          {isBuy ? 'Buy' : 'Sell'} · {transaction.symbol}
        </Text>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.date}>{formatDate(transaction.date)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.total, { color: isBuy ? Colors.text.primary : Colors.success.main }]}>
          {isBuy ? '-' : '+'}
          {formatMwk(transaction.units * transaction.price)}
        </Text>
        <Text style={styles.units}>
          {transaction.units} @ {formatMwk(transaction.price)}
        </Text>
      </View>
    </View>
  );
}

export function TransactionsPanel() {
  const sorted = [...mockTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <View>
      <Text style={styles.sectionTitle}>Transactions</Text>
      <Card style={styles.card}>
        {sorted.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </Card>
      <Text style={styles.footnote}>
        Illustrative settlement history. Confirmed transactions are provided by your
        stockbroker once the platform is connected.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  card: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  info: {
    flex: 1,
  },
  type: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  name: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  date: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 3,
  },
  total: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  units: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
});
