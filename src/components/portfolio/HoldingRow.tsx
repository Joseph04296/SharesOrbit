import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Radius } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { PortfolioHolding } from '@/types';
import { formatMwk } from '@/utils/format';
import { CompanyLogo } from '@/components/ui/CompanyLogo';

interface HoldingRowProps {
  holding: PortfolioHolding;
  onPress: () => void;
}

export function HoldingRow({ holding, onPress }: HoldingRowProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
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
        <Text style={[styles.gain, { color: positive ? colors.success.main : colors.error.main }]}>
          {positive ? '+' : ''}
          {formatMwk(gain)} ({positive ? '+' : ''}
          {gainPct.toFixed(1)}%)
        </Text>
      </View>
    </Pressable>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: colors.accent.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    ...typography.label,
    color: colors.secondary[700],
  },
  info: {
    flex: 1,
    marginRight: 8,
    marginLeft: 10,
  },
  name: {
    ...typography.valueSmall,
    fontSize: 14,
  },
  meta: {
    ...typography.caption,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  value: {
    ...typography.price,
  },
  gain: {
    ...typography.change,
    marginTop: 2,
  },
  });
