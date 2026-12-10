import { StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { Search, Star } from 'lucide-react-native';
import { Radius } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { Stock } from '@/types';
import { formatMwk } from '@/utils/format';
import { CompanyLogo } from '@/components/ui/CompanyLogo';

interface StockRowProps {
  stock: Stock;
  inWatchlist: boolean;
  onToggleWatch: () => void;
  onPress: () => void;
}

export function StockRow({ stock, inWatchlist, onToggleWatch, onPress }: StockRowProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const positive = stock.change >= 0;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${stock.name}, ${formatMwk(stock.price)}`}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.7 }]}
      >
        <CompanyLogo name={stock.name} symbol={stock.symbol} size={38} />
        <View style={styles.info}>
          <Text style={styles.symbol}>{stock.symbol}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {stock.name}
          </Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.price}>{formatMwk(stock.price)}</Text>
          <View
            style={[
              styles.changePill,
              { backgroundColor: positive ? colors.success.light : colors.error.light },
            ]}
          >
            <Text
              style={[
                styles.changeText,
                { color: positive ? colors.success.main : colors.error.main },
              ]}
            >
              {positive ? '+' : ''}
              {stock.changePercent.toFixed(2)}%
            </Text>
          </View>
        </View>
      </Pressable>
      <Pressable
        onPress={onToggleWatch}
        accessibilityRole="button"
        accessibilityLabel={inWatchlist ? `Remove ${stock.symbol} from watchlist` : `Add ${stock.symbol} to watchlist`}
        style={({ pressed }) => [styles.star, pressed && { opacity: 0.5 }]}
      >
        <Star
          size={18}
          color={inWatchlist ? colors.warning.main : colors.border.strong}
          fill={inWatchlist ? colors.warning.main : 'transparent'}
        />
      </Pressable>
    </View>
  );
}

export function StockSearchBar({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (t: string) => void;
}) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  return (
    <View style={styles.searchWrap}>
      <Search size={18} color={colors.text.muted} />
      <TextInput
        style={styles.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder="Search listed companies"
        placeholderTextColor={colors.text.muted}
        accessibilityLabel="Search listed companies"
      />
    </View>
  );
}

export function SectorFilterChips({
  sectors,
  active,
  onSelect,
}: {
  sectors: string[];
  active: string;
  onSelect: (sector: string) => void;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.chipsRow}>
      {sectors.map((s) => (
        <Pressable
          key={s}
          onPress={() => onSelect(s)}
          accessibilityRole="button"
          accessibilityLabel={`Filter ${s}`}
          style={[styles.chip, active === s && styles.chipActive]}
        >
          <Text style={[styles.chipText, active === s && styles.chipTextActive]}>{s}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
  },
  info: {
    flex: 1,
    marginRight: 8,
    marginLeft: 10,
  },
  symbol: {
    ...typography.valueSmall,
    fontSize: 14,
  },
  name: {
    ...typography.caption,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  price: {
    ...typography.price,
  },
  changePill: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
  },
  changeText: {
    ...typography.change,
    fontSize: 11,
    lineHeight: 15,
  },
  star: {
    padding: 8,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingVertical: 5,
    paddingHorizontal: 12,
    backgroundColor: colors.surface.card,
  },
  chipActive: {
    backgroundColor: colors.secondary[700],
    borderColor: colors.secondary[700],
  },
  chipText: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.secondary,
  },
  chipTextActive: {
    color: colors.accent.onMint,
  },
  });