import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components';
import { CompanyLogo } from '@/components/ui';
import { mockStocks, mockTransactions } from '@/services';
import { Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatDate, formatMwk } from '@/utils/format';
import type { Transaction } from '@/types';

function stockName(symbol: string): string {
  return mockStocks.find((stock) => stock.symbol === symbol)?.name ?? symbol;
}

function TransactionRow({
  transaction,
  showDivider,
}: {
  transaction: Transaction;
  showDivider: boolean;
}) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const name = stockName(transaction.symbol);
  const isBuy = transaction.type === 'buy';

  return (
    <View style={[styles.row, showDivider && styles.rowDivider]}>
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
        <Text style={[styles.total, { color: isBuy ? colors.text.primary : colors.success.main }]}>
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
  const styles = useThemeStyles(createStyles);
  const sorted = [...mockTransactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <View>
      <Text style={styles.sectionTitle}>Transactions</Text>
      <Card style={styles.card}>
        {sorted.map((transaction, index) => (
          <TransactionRow key={transaction.id} transaction={transaction} showDivider={index > 0} />
        ))}
      </Card>
      <Text style={styles.footnote}>
        Illustrative settlement history. Confirmed transactions are provided by your
        stockbroker once the platform is connected.
      </Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  sectionTitle: {
    ...typography.label,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text.secondary,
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
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  info: {
    flex: 1,
  },
  type: {
    ...typography.valueSmall,
    fontSize: 14,
  },
  name: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  date: {
    ...typography.footnote,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 3,
  },
  total: {
    ...typography.price,
  },
  units: {
    ...typography.footnote,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  });
