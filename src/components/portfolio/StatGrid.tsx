import { StyleSheet, Text, View } from 'react-native';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';

interface StatItemProps {
  label: string;
  value: string;
  tone?: 'default' | 'positive' | 'negative';
}

function StatItem({ label, value, tone = 'default' }: StatItemProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const valueColor =
    tone === 'positive' ? colors.success.main : tone === 'negative' ? colors.error.main : colors.text.primary;
  return (
    <View style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

export function StatGrid({ items }: { items: StatItemProps[] }) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <StatItem key={item.label} {...item} />
      ))}
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  item: {
    flexBasis: '47%',
    flexGrow: 1,
    paddingVertical: 8,
  },
  label: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  value: {
    ...typography.price,
    fontSize: 14,
    marginTop: 4,
  },
  });
