import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components';
import { DemoBadge } from './DemoBadge';
import { Spacing, Radius } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';
import { AllocationSlice } from '@/types';

interface PortfolioAllocationProps {
  allocation: AllocationSlice[];
}

export function PortfolioAllocation({ allocation }: PortfolioAllocationProps) {
  const styles = useThemeStyles(createStyles);
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Asset allocation</Text>
        <DemoBadge />
      </View>
      <View style={styles.bar}>
        {allocation.map((slice) => (
          <View
            key={slice.label}
            style={[styles.segment, { backgroundColor: slice.color, flex: slice.percent }]}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {allocation.map((slice) => (
          <View key={slice.label} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: slice.color }]} />
            <Text style={styles.legendLabel}>{slice.label}</Text>
            <Text style={styles.legendPercent}>{slice.percent}%</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

const createStyles = ({ typography }: ThemeTokens) =>
  StyleSheet.create({
  card: {
    paddingVertical: Spacing.md + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md - 2,
  },
  title: {
    ...typography.cardTitle,
  },
  bar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: Radius.full,
    overflow: 'hidden',
    gap: 2,
  },
  segment: {
    height: '100%',
  },
  legend: {
    marginTop: Spacing.md - 2,
    gap: Spacing.sm - 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm - 2,
  },
  legendLabel: {
    flex: 1,
    ...typography.bodySmall,
  },
  legendPercent: {
    ...typography.price,
    fontSize: 13,
    lineHeight: 18,
  },
  });
