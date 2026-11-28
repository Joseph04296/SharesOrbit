import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react-native';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Colors, Radius, Spacing, FontFamily } from '@/constants';
import { formatMwk } from '@/utils/format';
import { PortfolioSummary } from '@/types';

interface PortfolioSummaryCardProps {
  summary: PortfolioSummary;
}

export function PortfolioSummaryCard({ summary }: PortfolioSummaryCardProps) {
  const [hidden, setHidden] = useState(false);
  const positive = summary.performancePercent >= 0;

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionLabel}>TOTAL PORTFOLIO VALUE</Text>
        <View style={styles.headerRight}>
          <DemoBadge />
          <Pressable
            onPress={() => setHidden((v) => !v)}
            accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
            accessibilityRole="button"
            style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
          >
            {hidden ? (
              <EyeOff size={18} color={Colors.text.muted} />
            ) : (
              <Eye size={18} color={Colors.text.muted} />
            )}
          </Pressable>
        </View>
      </View>

      <Text style={[styles.value, hidden && styles.hiddenValue]}>
        {hidden ? '•• ••• •••' : formatMwk(summary.totalValue)}
      </Text>

      <View style={styles.performanceRow}>
        <View style={[styles.performancePill, positive ? styles.pillPositive : styles.pillNegative]}>
          {positive ? (
            <TrendingUp size={14} color={Colors.success.main} />
          ) : (
            <TrendingDown size={14} color={Colors.error.main} />
          )}
          <Text
            style={[
              styles.performanceText,
              { color: positive ? Colors.success.main : Colors.error.main },
            ]}
          >
            {positive ? '+' : ''}
            {summary.performancePercent.toFixed(1)}%
          </Text>
        </View>
        <Text style={styles.performanceLabel}>Illustrative performance</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.balanceRow}>
        <Text style={styles.balanceLabel}>Available balance</Text>
        <Text style={[styles.balanceValue, hidden && styles.hiddenValue]}>
          {hidden ? '••• •••' : formatMwk(summary.availableBalance)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg - 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: Colors.text.secondary,
  },
  value: {
    fontFamily: FontFamily.bold,
    fontSize: 32,
    lineHeight: 40,
    color: Colors.text.primary,
    marginTop: Spacing.sm,
  },
  hiddenValue: {
    letterSpacing: 2,
  },
  performanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    marginTop: Spacing.sm,
  },
  performancePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillPositive: {
    backgroundColor: Colors.success.light,
  },
  pillNegative: {
    backgroundColor: Colors.error.light,
  },
  performanceText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  performanceLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.muted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginVertical: Spacing.md - 2,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  balanceValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.text.primary,
  },
});
