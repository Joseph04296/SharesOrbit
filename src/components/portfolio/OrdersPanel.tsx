import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';

import { Card, EmptyState, ErrorState, Skeleton } from '@/components';
import { CompanyLogo, OrderStatusBadge } from '@/components/ui';
import { api, mockStocks, subscribeToOrders } from '@/services';
import { configureOrderNotifications, notifyOrderStatusChange } from '@/services/notifications';
import { isSupabaseConfigured } from '@/services/supabase';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatDate, formatDateTime, formatMwk, formatOrderRef } from '@/utils/format';
import { Order } from '@/types';

function stockName(symbol: string): string {
  return mockStocks.find((stock) => stock.symbol === symbol)?.name ?? symbol;
}

function OrderRow({
  order,
  expanded,
  onToggle,
  showDivider,
}: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  showDivider: boolean;
}) {
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const reference = formatOrderRef(order.id);
  const name = stockName(order.symbol);

  return (
    <View style={[styles.rowWrap, showDivider && styles.rowDivider]}>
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
          color={colors.text.muted}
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
          {order.updatedAt && order.updatedAt !== order.date ? (
            <DetailRow label="Last updated" value={formatDateTime(order.updatedAt)} />
          ) : null}
          <DetailRow label="Reference" value={reference} />
          {order.brokerNote ? <DetailRow label="Broker note" value={order.brokerNote} /> : null}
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
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, accent && styles.detailValueAccent]}>{value}</Text>
    </View>
  );
}

function OrdersSkeleton() {
  const styles = useThemeStyles(createStyles);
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

export function OrdersPanel() {
  const styles = useThemeStyles(createStyles);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const seenStatusesRef = useRef<Map<string, Order['status']> | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void configureOrderNotifications();
  }, []);

  const loadOrders = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getOrders()
      .then((data) => {
        if (!active) return;

        if (isSupabaseConfigured) {
          const previous = seenStatusesRef.current;
          if (previous) {
            for (const order of data) {
              const previousStatus = previous.get(order.id);
              if (previousStatus && previousStatus !== order.status) {
                void notifyOrderStatusChange(order);
              }
            }
          }
          seenStatusesRef.current = new Map(data.map((order) => [order.id, order.status]));
        }

        setOrders(data);
        setLoading(false);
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

  useEffect(() => subscribeToOrders(() => void loadOrders()), [loadOrders]);

  const pending = orders.filter((o) => o.status === 'pending');
  const history = orders.filter((o) => o.status !== 'pending');

  const toggle = (id: string) => setExpandedId((current) => (current === id ? null : id));

  if (loading) return <OrdersSkeleton />;
  if (error) return <ErrorState message={error} onRetry={() => loadOrders()} />;

  return (
    <View>
      {pending.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Pending broker review</Text>
          <Card style={styles.card}>
            {pending.map((order, index) => (
              <OrderRow
                key={order.id}
                order={order}
                expanded={expandedId === order.id}
                onToggle={() => toggle(order.id)}
                showDivider={index > 0}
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
          {history.map((order, index) => (
            <OrderRow
              key={order.id}
              order={order}
              expanded={expandedId === order.id}
              onToggle={() => toggle(order.id)}
              showDivider={index > 0}
            />
          ))}
        </Card>
      )}

      <Text style={styles.footnote}>
        Submitted instructions are reviewed by your broker. SharesOrbit does not
        execute exchange trades.
      </Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  sectionTitle: {
    ...typography.label,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  card: {
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  rowWrap: {},
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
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
    ...typography.valueSmall,
    fontSize: 14,
  },
  name: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  reference: {
    ...typography.footnote,
    letterSpacing: 0.3,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  total: {
    ...typography.valueSmall,
    fontSize: 14,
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
    backgroundColor: colors.background.light,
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
    ...typography.bodySmall,
  },
  detailValue: {
    ...typography.price,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
    flexShrink: 1,
  },
  detailValueAccent: {
    ...typography.valueSmall,
    color: colors.accent.mint,
  },
  detailNotice: {
    ...typography.footnote,
    marginTop: Spacing.xs,
  },
  emptyCard: {
    paddingVertical: 0,
    marginBottom: Spacing.lg,
  },
  footnote: {
    ...typography.footnote,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 4,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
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
