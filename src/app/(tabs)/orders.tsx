import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

import { Card, ContentContainer, EmptyState, ErrorState, Skeleton } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { api } from '@/services';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
import { formatDate, formatMwk } from '@/utils/format';
import { Order, OrderStatus } from '@/types';

const STATUS_STYLES: Record<OrderStatus, { bg: string; text: string; label: string }> = {
  pending: { bg: Colors.warning.light, text: Colors.warning.dark, label: 'Broker review' },
  executed: { bg: Colors.success.light, text: Colors.success.dark, label: 'Executed' },
  cancelled: { bg: Colors.error.light, text: Colors.error.dark, label: 'Cancelled' },
};

function OrderRow({ order }: { order: Order }) {
  const status = STATUS_STYLES[order.status];
  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.type}>
          {order.type === 'buy' ? 'Buy' : 'Sell'} — {order.symbol}
        </Text>
        <Text style={styles.detail}>
          {order.units} units @ {formatMwk(order.price)}
        </Text>
        <Text style={styles.date}>{formatDate(order.date)}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.total}>{formatMwk(order.units * order.price)}</Text>
        <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
        </View>
      </View>
    </View>
  );
}

function OrdersSkeleton() {
  return (
    <Card style={styles.card}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeletonRow}>
          <View style={styles.skeletonLeft}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="70%" height={12} />
            <Skeleton width="40%" height={11} />
          </View>
          <View style={styles.skeletonRight}>
            <Skeleton width={72} height={14} />
            <Skeleton width={64} height={20} radius={Radius.full} />
          </View>
        </View>
      ))}
    </Card>
  );
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getOrders()
      .then((data) => {
        if (active) {
          setOrders(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load orders. Please try again.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(loadOrders);

  const pending = orders.filter((o) => o.status === 'pending');
  const history = orders.filter((o) => o.status !== 'pending');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ContentContainer>
          <Text style={styles.title}>Orders</Text>
          <Text style={styles.subtitle}>
            Your buy and sell instructions submitted for broker review.
          </Text>

          <View style={styles.noticeRow}>
            <DemoBadge />
            <Text style={styles.noticeText}>
              Instructions only — orders are executed by your stockbroker.
            </Text>
          </View>

          {loading ? (
            <OrdersSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={() => loadOrders()} />
          ) : (
            <>
              {pending.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Pending review</Text>
                  <Card style={styles.card}>
                    {pending.map((order) => (
                      <OrderRow key={order.id} order={order} />
                    ))}
                  </Card>
                </>
              )}

              <Text style={styles.sectionTitle}>Order history</Text>
              {history.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <EmptyState
                    title="No completed orders yet"
                    message="Executed or cancelled orders will appear here."
                  />
                </Card>
              ) : (
                <Card style={styles.card}>
                  {history.map((order) => (
                    <OrderRow key={order.id} order={order} />
                  ))}
                </Card>
              )}
            </>
          )}

          <Text style={styles.footnote}>
            Illustrative demonstration orders. SharesOrbit does not execute trades; all
            transactions are handled by your licensed stockbroker.
          </Text>
        </ContentContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.main,
  },
  scroll: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.text.primary,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text.secondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  noticeText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.text.secondary,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  card: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  info: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  type: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  detail: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  date: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  total: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  statusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
  },
  emptyCard: {
    paddingVertical: 0,
    marginBottom: Spacing.lg,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  skeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
    gap: Spacing.md,
  },
  skeletonLeft: {
    flex: 1,
    gap: 8,
  },
  skeletonRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
});
