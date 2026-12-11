import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { smoothPath } from '@/utils/chartPath';
import { PerformancePoint, PortfolioPeriod } from '@/types';

const PERIOD_DAYS: Record<PortfolioPeriod, number> = {
  '1D': 1,
  '1W': 7,
  '1M': 31,
  '3M': 93,
  '1Y': 365,
  ALL: 3650,
};

const PERIODS: PortfolioPeriod[] = ['1D', '1W', '1M', '3M', '1Y', 'ALL'];

const CHART_W = 320;
const CHART_H = 140;
const PAD = 6;

/** Faded horizontal guides behind the trend line. */
const GRID_RATIOS = [0.2, 0.4, 0.6, 0.8];

interface PerformanceChartProps {
  history: PerformancePoint[];
  period: PortfolioPeriod;
  onPeriodChange?: (period: PortfolioPeriod) => void;
  accentColor?: string;
  showPeriodSelector?: boolean;
}

export function PerformanceChart({
  history,
  period,
  onPeriodChange,
  accentColor,
  showPeriodSelector = true,
}: PerformanceChartProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const resolvedAccentColor = accentColor ?? colors.secondary[700];
  const filtered = useMemo(() => {
    if (history.length < 2) return history;

    // Anchor the range to the latest data point so rendering stays deterministic.
    const days = PERIOD_DAYS[period];
    const latest = new Date(history[history.length - 1].date).getTime();
    const cutoff = latest - days * 24 * 60 * 60 * 1000;
    const slice = history.filter((p) => new Date(p.date).getTime() >= cutoff);
    if (slice.length < 2) return history.slice(-2);

    // The series mixes daily closes with an intraday tail on the last day.
    // Points are spaced evenly, so keep one close per day outside the 1D view;
    // otherwise the 48 half-hourly samples would fill most of the chart.
    if (period === '1D') return slice;

    const byDay = new Map<string, PerformancePoint>();
    for (const point of slice) byDay.set(point.date.slice(0, 10), point);
    const daily = Array.from(byDay.values());
    return daily.length >= 2 ? daily : slice;
  }, [history, period]);

  const { path, positive } = useMemo(() => {
    const values = filtered.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const stepX = (CHART_W - PAD * 2) / (filtered.length - 1);
    const points = filtered.map((p, i) => ({
      x: PAD + i * stepX,
      y: PAD + (1 - (p.value - min) / range) * (CHART_H - PAD * 2),
    }));
    return {
      path: smoothPath(points),
      positive: values[values.length - 1] >= values[0],
    };
  }, [filtered]);

  const lineColor = positive ? resolvedAccentColor : colors.error.main;
  if (filtered.length < 2) return null;
  const change = ((filtered[filtered.length - 1].value - filtered[0].value) / filtered[0].value) * 100;

  return (
    <View>
      {showPeriodSelector ? (
        <View style={styles.headerRow}>
          <Text style={[styles.change, { color: lineColor }]}>
            {change >= 0 ? '+' : ''}
            {change.toFixed(2)}% {period === '1D' ? 'today' : `over ${period}`}
          </Text>
        </View>
      ) : null}
      <Svg width="100%" height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none">
        {GRID_RATIOS.map((ratio) => (
          <Line
            key={ratio}
            x1={0}
            x2={CHART_W}
            y1={CHART_H * ratio}
            y2={CHART_H * ratio}
            stroke={colors.border.default}
            strokeWidth={1}
          />
        ))}
        <Path d={path} fill="none" stroke={lineColor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      {showPeriodSelector && onPeriodChange ? (
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <Text
              key={p}
              onPress={() => onPeriodChange(p)}
              style={[styles.period, p === period && styles.periodActive]}
              accessibilityRole="button"
              accessibilityLabel={`Show ${p} performance`}
            >
              {p}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  change: {
    ...typography.change,
    fontSize: 13,
    lineHeight: 18,
  },
  periodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  period: {
    ...typography.label,
    fontSize: 12,
    lineHeight: 16,
    color: colors.text.muted,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  periodActive: {
    color: colors.secondary[700],
    backgroundColor: colors.secondary[50],
  },
  });
