import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, FontFamily } from '@/constants';
import { PortfolioHolding } from '@/types';
import { formatMwk } from '@/utils/format';
import { CompanyLogo } from '@/components/ui/CompanyLogo';

interface HoldingRowProps {
  holding: PortfolioHolding;
  onPress: () => void;
}

export function HoldingRow({ holding, onPress }: HoldingRowProps) {
  const value = holding.units * holding.currentPrice;
  const cost = holding.units * holding.averageCost;
  const gain = value - cost;
  const gainPct = (gain / cost) * 100;
  const positive = gain >= 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${holding.name}, value ${formatMwk(value)}`}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <CompanyLogo name={holding.name} symbol={holding.symbol} size={38} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {holding.name}
        </Text>
        <Text style={styles.meta}>
          {holding.units} units · avg {formatMwk(holding.averageCost)}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.value}>{formatMwk(value)}</Text>
        <Text style={[styles.gain, { color: positive ? Colors.success.main : Colors.error.main }]}>
          {positive ? '+' : ''}
          {formatMwk(gain)} ({positive ? '+' : ''}
          {gainPct.toFixed(1)}%)
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: Colors.secondary[700],
  },
  info: {
    flex: 1,
    marginRight: 8,
    marginLeft: 10,
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  meta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  gain: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    marginTop: 2,
  },
});
