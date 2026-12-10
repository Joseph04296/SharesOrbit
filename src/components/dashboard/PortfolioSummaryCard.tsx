import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react-native';

import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatMwk } from '@/utils/format';
import { PortfolioSummary } from '@/types';
import { DemoBadge } from './DemoBadge';

interface PortfolioSummaryCardProps {
  summary: PortfolioSummary;
}

function formatCompact(value: number) {
  return formatMwk(Math.round(value));
}

export function PortfolioSummaryCard({ summary }: PortfolioSummaryCardProps) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [displayValue, setDisplayValue] = useState(summary.totalValue);
  const [animatedValue] = useState(() => new Animated.Value(0));
  const positive = summary.performancePercent >= 0;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    animatedValue.setValue(0);
    const id = animatedValue.addListener(({ value }) => {
      setDisplayValue(value * summary.totalValue);
    });

    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    return () => {
      animatedValue.removeListener(id);
      animatedValue.stopAnimation();
    };
  }, [animatedValue, reduceMotion, summary.totalValue]);

  const shownValue = reduceMotion ? summary.totalValue : displayValue;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionLabel}>TOTAL PORTFOLIO VALUE</Text>
        <View style={styles.headerRight}>
          <DemoBadge />
          <Pressable
            onPress={() => setHidden((v) => !v)}
            accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
          >
            {hidden ? <EyeOff size={18} color={colors.text.secondary} /> : <Eye size={18} color={colors.text.secondary} />}
          </Pressable>
        </View>
      </View>

      <Text style={styles.value} accessibilityLabel={`Total portfolio value ${formatMwk(summary.totalValue)}`}>
        {hidden ? '••••••••' : formatCompact(shownValue)}
      </Text>

      <View style={styles.performanceRow}>
        <View style={[styles.performancePill, positive ? styles.pillPositive : styles.pillNegative]}>
          {positive ? <TrendingUp size={14} color={colors.success.main} /> : <TrendingDown size={14} color={colors.error.main} />}
          <Text style={[styles.performanceText, { color: positive ? colors.success.main : colors.error.main }]}>
            {positive ? '+' : ''}
            {summary.performancePercent.toFixed(1)}%
          </Text>
        </View>
        <Text style={styles.performanceLabel}>this month</Text>
      </View>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  card: {
    paddingVertical: Spacing.xs,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sectionLabel: { ...typography.labelSmall, letterSpacing: 1, color: colors.text.secondary },
  iconButton: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.72 },
  value: { ...typography.valueDisplay, fontSize: 40, lineHeight: 48, marginTop: Spacing.md },
  performanceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm + 2, marginTop: Spacing.sm },
  performancePill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5 },
  pillPositive: { backgroundColor: colors.success.light },
  pillNegative: { backgroundColor: colors.error.light },
  performanceText: { ...typography.change, fontSize: 13, lineHeight: 18 },
  performanceLabel: { ...typography.bodySmall, fontSize: 13, lineHeight: 18, color: colors.text.secondary },
  });
