import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';

import { Card, ContentContainer, EmptyState, ErrorState, Skeleton } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { CompanyLogo, OrderStatusBadge } from '@/components/ui';
import { api, mockStocks } from '@/services';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
import { formatDate, formatMwk, formatOrderRef } from '@/utils/format';
import { Order } from '@/types';

function stockName(symbol: string): string {
  return mockStocks.find((stock) => stock.symbol === symbol)?.name ?? symbol;
}

function OrderRow({
  order,
  expanded,
  onToggle,
}: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
}) {
  const reference = formatOrderRef(order.id);
  const name = stockName(order.symbol);

  return (
    <View style={styles.rowWrap}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${order.type === 'buy' ? 'Buy' : 'Sell'} instruction for ${order.symbol}, ${reference}`}
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <CompanyLogo name={name} symbol={order.symbol} size={40} />
        <View style={styles.info}>
          <Text style={styles.type}>
            {order.type === 'buy' ? 'Buy' : 'Sell'} · {order.symbol}
          </Text>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.reference}>{reference}</Text>
        </View>
        <View style={styles.right}>
          <Text style={styles.total}>{formatMwk(order.units * order.price)}</Text>
          <OrderStatusBadge status={order.status} />
        </View>
        <ChevronDown
          size={16}
          color={Colors.text.muted}
          style={[styles.chevron, expanded && styles.chevronOpen]}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.detailBlock}>
          <DetailRow label="Instruction" value={order.type === 'buy' ? 'Buy' : 'Sell'} />
          <DetailRow label="Shares" value={String(order.units)} />
          <DetailRow label="Estimated price / share" value={formatMwk(order.price)} />
          <DetailRow
            label={order.type === 'buy' ? 'Estimated cost' : 'Estimated proceeds'}
            value={formatMwk(order.units * order.price)}
            accent
          />
          <DetailRow label="Submitted" value={formatDate(order.date)} />
          <DetailRow label="Reference" value={reference} />
          <Text style={styles.detailNotice}>
            This is an investor instruction submitted for broker review. It does not confirm
            execution or settlement.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function DetailRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, accent && styles.detailValueAccent]}>{value}</Text>
    </View>
  );
}

function OrdersSkeleton() {
  return (
    <Card style={styles.card}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeletonRow}>
          <Skeleton width={40} height={40} radius={12} />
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
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  const toggle = (id: string) => setExpandedId((current) => (current === id ? null : id));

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
              Instructions only — orders are reviewed and executed by your stockbroker.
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
                  <Text style={styles.sectionTitle}>Pending broker review</Text>
                  <Card style={styles.card}>
                    {pending.map((order) => (
                      <OrderRow
                        key={order.id}
                        order={order}
                        expanded={expandedId === order.id}
                        onToggle={() => toggle(order.id)}
                      />
                    ))}
                  </Card>
                </>
              )}

              <Text style={styles.sectionTitle}>Order history</Text>
              {history.length === 0 ? (
                <Card style={styles.emptyCard}>
                  <EmptyState
                    title="No reviewed instructions yet"
                    message="Broker-reviewed, rejected or cancelled instructions will appear here."
                  />
                </Card>
              ) : (
                <Card style={styles.card}>
                  {history.map((order) => (
                    <OrderRow
                      key={order.id}
                      order={order}
                      expanded={expandedId === order.id}
                      onToggle={() => toggle(order.id)}
                    />
                  ))}
                </Card>
              )}
            </>
          )}

          <Text style={styles.footnote}>
            Illustrative demonstration instructions. SharesOrbit does not execute trades; all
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
    fontFamily: FontFamily.semiBold,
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
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  card: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  rowWrap: {
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 4,
  },
  info: {
    flex: 1,
  },
  type: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  name: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  reference: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    letterSpacing: 0.3,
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
  chevron: {
    marginLeft: -Spacing.xs,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  pressed: {
    opacity: 0.72,
  },
  detailBlock: {
    backgroundColor: Colors.background.light,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm + 4,
    gap: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
  detailLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  detailValue: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.primary,
    textAlign: 'right',
    flexShrink: 1,
  },
  detailValueAccent: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: Colors.accent.mint,
  },
  detailNotice: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.text.muted,
    marginTop: Spacing.xs,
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
    alignItems: 'center',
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
