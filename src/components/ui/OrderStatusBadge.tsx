import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/constants';
import type { OrderStatus } from '@/types';

const STATUS_STYLES: Record<OrderStatus, { bg: string; text: string; label: string }> = {
  pending: { bg: Colors.warning.light, text: Colors.warning.dark, label: 'Pending review' },
  executed: { bg: Colors.success.light, text: Colors.success.dark, label: 'Executed' },
  cancelled: { bg: Colors.error.light, text: Colors.error.dark, label: 'Cancelled' },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <View style={[styles.pill, { backgroundColor: style.bg }]}>
      <Text style={[styles.text, { color: style.text }]}>{style.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    ...Typography.labelSmall,
    fontSize: 11,
    lineHeight: 15,
  },
});
