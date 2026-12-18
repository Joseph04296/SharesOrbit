import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { smoothPath } from '@/utils/chartPath';
import { formatDate, formatMwk } from '@/utils/format';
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
const TOOLTIP_W = 132;
const HAPTIC_INTERVAL_MS = 45;

/** Faded horizontal guides behind the trend line. */
const GRID_RATIOS = [0.2, 0.4, 0.6, 0.8];

function formatScrubTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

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
  const [chartWidth, setChartWidth] = useState(0);
  // Pair the highlighted point with the series it belongs to. Switching period
  // produces a new `filtered` array, so the stale selection simply stops
  // matching instead of needing an effect to clear it.
  const [scrub, setScrub] = useState<{ index: number; series: PerformancePoint[] } | null>(
    null,
  );
  const lastHapticAt = useRef(0);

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

  const { path, positive, points, change } = useMemo(() => {
    if (filtered.length < 2) {
      return { path: '', positive: true, points: [] as { x: number; y: number }[], change: 0 };
    }

    const values = filtered.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const stepX = (CHART_W - PAD * 2) / (filtered.length - 1);
    const chartPoints = filtered.map((p, i) => ({
      x: PAD + i * stepX,
      y: PAD + (1 - (p.value - min) / range) * (CHART_H - PAD * 2),
    }));

    return {
      path: smoothPath(chartPoints),
      positive: values[values.length - 1] >= values[0],
      points: chartPoints,
      change: ((values[values.length - 1] - values[0]) / values[0]) * 100,
    };
  }, [filtered]);

  // A new period or dataset invalidates any previous finger position because
  // `scrub.series` no longer matches the current `filtered` array.
  const activeIndex = scrub && scrub.series === filtered ? scrub.index : null;

  const updateFromX = useCallback(
    (x: number) => {
      if (chartWidth <= 0 || filtered.length < 2) return;

      const padPx = (PAD / CHART_W) * chartWidth;
      const usable = Math.max(1, chartWidth - padPx * 2);
      const ratio = Math.min(1, Math.max(0, (x - padPx) / usable));
      const index = Math.round(ratio * (filtered.length - 1));

      // React bails out when the same point is already highlighted.
      setScrub((current) =>
        current && current.series === filtered && current.index === index
          ? current
          : { index, series: filtered },
      );
    },
    [chartWidth, filtered],
  );

  // Haptics live outside the responder so no ref is read while it is being
  // built. One light tick per newly highlighted point, with a short floor so a
  // fast drag across dense intraday data does not buzz the motor continuously.
  useEffect(() => {
    if (!scrub) return;
    const now = Date.now();
    if (now - lastHapticAt.current < HAPTIC_INTERVAL_MS) return;
    lastHapticAt.current = now;
    void Haptics.selectionAsync().catch(() => {});
  }, [scrub]);

  // Only claim horizontal drags, so the surrounding page can still scroll
  // vertically when the finger starts on the chart.
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 6 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderGrant: (event) => updateFromX(event.nativeEvent.locationX),
        onPanResponderMove: (event) => updateFromX(event.nativeEvent.locationX),
        onPanResponderRelease: () => setScrub(null),
        onPanResponderTerminate: () => setScrub(null),
        onPanResponderTerminationRequest: () => false,
      }),
    [updateFromX],
  );

  const lineColor = positive ? resolvedAccentColor : colors.error.main;
  if (filtered.length < 2) return null;

  const activePoint = activeIndex !== null ? points[activeIndex] : undefined;
  const activeData = activeIndex !== null ? filtered[activeIndex] : undefined;
  const scrubbing =
    activePoint && activeData && chartWidth > 0 ? { point: activePoint, data: activeData } : null;
  const tooltipLeft = scrubbing
    ? Math.max(
        0,
        Math.min(chartWidth - TOOLTIP_W, (scrubbing.point.x / CHART_W) * chartWidth - TOOLTIP_W / 2),
      )
    : 0;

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
      <View
        style={styles.chartArea}
        onLayout={(event) => setChartWidth(event.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
        accessible
        accessibilityLabel={`${period === '1D' ? 'Today' : period} performance chart, ${
          change >= 0 ? 'up' : 'down'
        } ${Math.abs(change).toFixed(2)} percent`}
      >
        <Svg
          width="100%"
          height={CHART_H}
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          preserveAspectRatio="none"
        >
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
          <Path
            d={path}
            fill="none"
            stroke={lineColor}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {scrubbing ? (
            <>
              <Line
                x1={scrubbing.point.x}
                x2={scrubbing.point.x}
                y1={PAD}
                y2={CHART_H - PAD}
                stroke={colors.text.muted}
                strokeWidth={1}
                strokeDasharray="3 4"
                opacity={0.7}
              />
              <Circle
                cx={scrubbing.point.x}
                cy={scrubbing.point.y}
                r={4}
                fill={lineColor}
                stroke={colors.background.main}
                strokeWidth={2}
              />
            </>
          ) : null}
        </Svg>
        {scrubbing && chartWidth > 0 ? (
          <View pointerEvents="none" style={[styles.tooltip, { left: tooltipLeft }]}>
            <Text style={styles.tooltipValue} numberOfLines={1}>
              {formatMwk(scrubbing.data.value)}
            </Text>
            <Text style={styles.tooltipDate}>
              {period === '1D' ? formatScrubTime(scrubbing.data.date) : formatDate(scrubbing.data.date)}
            </Text>
          </View>
        ) : null}
      </View>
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

const createStyles = ({ colors, typography, shadow }: ThemeTokens) =>
  StyleSheet.create({
  chartArea: {
    position: 'relative',
  },
  tooltip: {
    position: 'absolute',
    top: 4,
    width: TOOLTIP_W,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadow.card,
  },
  tooltipValue: {
    ...typography.valueSmall,
    fontSize: 13,
    lineHeight: 18,
  },
  tooltipDate: {
    ...typography.caption,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 1,
  },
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
