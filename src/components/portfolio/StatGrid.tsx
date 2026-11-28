import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontFamily, Radius } from '@/constants';

interface StatItemProps {
  label: string;
  value: string;
  tone?: 'default' | 'positive' | 'negative';
}

function StatItem({ label, value, tone = 'default' }: StatItemProps) {
  const valueColor =
    tone === 'positive' ? Colors.success.main : tone === 'negative' ? Colors.error.main : Colors.text.primary;
  return (
    <View style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

export function StatGrid({ items }: { items: StatItemProps[] }) {
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <StatItem key={item.label} {...item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  item: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: Colors.surface.subtle,
    borderRadius: Radius.md,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.secondary,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    marginTop: 4,
  },
});
