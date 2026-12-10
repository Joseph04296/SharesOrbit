import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { DemoBadge } from './DemoBadge';
import { Spacing } from '@/constants';
import { useThemeStyles, type ThemeTokens } from '@/theme';
import { AllocationSlice } from '@/types';

interface PortfolioAllocationProps {
  allocation: AllocationSlice[];
}

const PIE_SIZE = 132;
const PIE_CENTER = PIE_SIZE / 2;

/** Point on the pie circle, with 0° at the top and angles growing clockwise. */
function polar(radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: PIE_CENTER + radius * Math.cos(rad),
    y: PIE_CENTER + radius * Math.sin(rad),
  };
}

/** A filled wedge from the centre between two angles. */
function wedgePath(startAngle: number, endAngle: number) {
  const radius = PIE_CENTER;
  const start = polar(radius, startAngle);
  const end = polar(radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${PIE_CENTER} ${PIE_CENTER} L ${start.x.toFixed(2)} ${start.y.toFixed(
    2,
  )} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export function PortfolioAllocation({ allocation }: PortfolioAllocationProps) {
  const styles = useThemeStyles(createStyles);
  const total = allocation.reduce((sum, slice) => sum + slice.percent, 0) || 1;

  const slices = allocation.map((slice, index) => {
    const before = allocation
      .slice(0, index)
      .reduce((sum, item) => sum + item.percent, 0);
    const start = (before / total) * 360;
    const end = ((before + slice.percent) / total) * 360;
    return { ...slice, start, end, sweep: end - start };
  });

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Asset allocation</Text>
        <DemoBadge />
      </View>
      <View style={styles.body}>
        <Svg width={PIE_SIZE} height={PIE_SIZE}>
          {slices.map((slice) =>
            slice.sweep >= 359.99 ? (
              <Circle
                key={slice.label}
                cx={PIE_CENTER}
                cy={PIE_CENTER}
                r={PIE_CENTER}
                fill={slice.color}
              />
            ) : (
              <Path key={slice.label} d={wedgePath(slice.start, slice.end)} fill={slice.color} />
            ),
          )}
        </Svg>
        <View style={styles.legend}>
          {allocation.map((slice) => (
            <View key={slice.label} style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: slice.color }]} />
              <Text style={styles.legendLabel}>{slice.label}</Text>
              <Text style={styles.legendPercent}>{slice.percent}%</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const createStyles = ({ typography }: ThemeTokens) =>
  StyleSheet.create({
  section: {
    marginBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: {
    ...typography.cardTitle,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md + 4,
  },
  legend: {
    flex: 1,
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
