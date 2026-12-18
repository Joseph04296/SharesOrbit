import { StyleSheet, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants';
import { useTheme, useThemeStyles, type ThemeTokens } from '@/theme';
import type { OrderStatus } from '@/types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  executed: 'Executed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();

  const statusColors = {
    pending: { bg: colors.warning.light, text: colors.warning.dark },
    approved: { bg: colors.accent.cyanSoft, text: colors.accent.cyan },
    executed: { bg: colors.success.light, text: colors.success.dark },
    rejected: { bg: colors.error.light, text: colors.error.dark },
    cancelled: { bg: colors.background.light, text: colors.text.muted },
  }[status];

  return (
    <View style={[styles.pill, { backgroundColor: statusColors.bg }]}>
      <Text style={[styles.text, { color: statusColors.text }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const createStyles = ({ typography }: ThemeTokens) =>
  StyleSheet.create({
    pill: {
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.sm + 2,
      paddingVertical: 4,
      alignSelf: 'flex-start',
    },
    text: {
      ...typography.labelSmall,
      fontSize: 11,
      lineHeight: 15,
    },
  });
