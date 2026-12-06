import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, Card, Screen } from '@/components';
import { api, mockPortfolio, mockStocks } from '@/services';
import { Stock } from '@/types';
import { Colors, FontFamily, Radius, Spacing, Typography } from '@/constants';
import { formatMwk } from '@/utils/format';

type OrderType = 'buy' | 'sell';

interface TradeOverrides {
  key: string;
  type: OrderType;
  stockId: string;
  price: string;
  units: string;
  message: string | null;
  error: string | null;
}

function readParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseOrderType(value: string | string[] | undefined): OrderType {
  return readParam(value) === 'sell' ? 'sell' : 'buy';
}

function findStock(symbol: string | string[] | undefined): Stock {
  const value = readParam(symbol);
  return mockStocks.find((stock) => stock.symbol.toLowerCase() === value?.toLowerCase()) ?? mockStocks[0];
}

function defaultPrice(type: OrderType, stock: Stock): string {
  if (type === 'sell') {
    const holding = mockPortfolio.find((item) => item.stockId === stock.id);
    if (holding) return String(holding.currentPrice);
  }
  return String(stock.price);
}

export default function TradeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string; symbol?: string }>();
  const paramsKey = `${readParam(params.type) ?? ''}|${readParam(params.symbol) ?? ''}`;

  const [overrides, setOverrides] = useState<TradeOverrides | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const active = overrides?.key === paramsKey ? overrides : null;
  const orderType = active?.type ?? parseOrderType(params.type);
  const baseStock = findStock(params.symbol);
  const stock = active?.stockId
    ? mockStocks.find((item) => item.id === active.stockId) ?? baseStock
    : baseStock;
  const holding = mockPortfolio.find((item) => item.stockId === stock.id);
  const price = active?.price ?? defaultPrice(orderType, stock);
  const units = active?.units ?? '';
  const message = active?.message ?? null;
  const error = active?.error ?? null;

  const update = (patch: Partial<TradeOverrides>) => {
    setOverrides({
      key: paramsKey,
      type: orderType,
      stockId: stock.id,
      price,
      units,
      message,
      error,
      ...patch,
    });
  };

  const selectStock = (nextStock: Stock) => {
    update({
      stockId: nextStock.id,
      price: String(nextStock.price),
      units: '',
      message: null,
      error: null,
    });
  };

  const changeType = (nextType: OrderType) => {
    update({
      type: nextType,
      price: defaultPrice(nextType, stock),
      message: null,
      error: null,
    });
  };

  const handleSubmit = async () => {
    const unitCount = Number(units);
    const unitPrice = Number(price);

    if (!units.trim() || !Number.isInteger(unitCount) || unitCount <= 0) {
      update({ error: 'Enter a whole number of units.', message: null });
      return;
    }
    if (!price.trim() || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      update({ error: 'Enter a valid price per share.', message: null });
      return;
    }
    if (orderType === 'sell' && !holding) {
      update({ error: `You do not hold ${stock.symbol} in this demo portfolio.`, message: null });
      return;
    }
    if (orderType === 'sell' && holding && unitCount > holding.units) {
      update({ error: `You hold ${holding.units} ${stock.symbol} units.`, message: null });
      return;
    }

    setSubmitting(true);
    try {
      await api.placeOrder({
        type: orderType,
        symbol: stock.symbol,
        units: unitCount,
        price: unitPrice,
        currency: stock.currency,
      });
      update({
        message: `${orderType === 'buy' ? 'Buy' : 'Sell'} instruction for ${unitCount} ${stock.symbol} units sent to your broker for review.`,
        error: null,
        units: '',
      });
    } catch {
      update({
        error: 'Unable to submit the instruction. Please try again.',
        message: null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={Typography.h1}>Trade</Text>
        <Text style={[Typography.body, styles.subtitle]}>
          Place a buy or sell instruction for broker review.
        </Text>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Instruction type</Text>
          <View style={styles.typeRow}>
            {(['buy', 'sell'] as const).map((type) => (
              <Pressable
                key={type}
                onPress={() => changeType(type)}
                accessibilityRole="button"
                accessibilityState={{ selected: orderType === type }}
                style={({ pressed }) => [
                  styles.typeButton,
                  orderType === type && styles.typeButtonActive,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.typeText, orderType === type && styles.typeTextActive]}>
                  {type === 'buy' ? 'Buy' : 'Sell'}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>Select stock</Text>
          {mockStocks.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => selectStock(item)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${item.symbol}`}
              accessibilityState={{ selected: item.id === stock.id }}
              style={({ pressed }) => [
                styles.stockRow,
                item.id === stock.id && styles.stockRowActive,
                pressed && { opacity: 0.7 },
              ]}
            >
              <View style={styles.stockInfo}>
                <Text style={styles.stockSymbol}>{item.symbol}</Text>
                <Text style={styles.stockName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
              <Text style={styles.stockPrice}>{formatMwk(item.price)}</Text>
            </Pressable>
          ))}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>
            {orderType === 'buy' ? 'Buy' : 'Sell'} instruction — {stock.symbol}
          </Text>
          <Text style={styles.hint}>
            Submitted to your stockbroker for review — no trade is executed by SharesOrbit.
          </Text>
          {holding ? (
            <Text style={styles.holdingNote}>You hold {holding.units} {stock.symbol} units.</Text>
          ) : null}

          <Text style={styles.fieldLabel}>Units</Text>
          <TextInput
            style={styles.input}
            value={units}
            onChangeText={(value) => update({ units: value, error: null })}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={Colors.text.muted}
            accessibilityLabel="Units"
          />

          <Text style={styles.fieldLabel}>Price per share (MWK)</Text>
          <TextInput
            style={styles.input}
            value={price}
            onChangeText={(value) => update({ price: value, error: null })}
            keyboardType="decimal-pad"
            accessibilityLabel="Price per share"
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Button
            title="Submit to Broker"
            onPress={handleSubmit}
            loading={submitting}
            style={styles.submit}
          />
        </Card>

        {message ? (
          <Card style={styles.card}>
            <Text style={styles.messageText}>{message}</Text>
            <Button
              title="View Orders"
              variant="secondary"
              onPress={() => router.push('/orders')}
              style={styles.submit}
            />
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  subtitle: {
    marginTop: Spacing.xs,
  },
  card: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.text.primary,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  typeButton: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border.light,
  },
  typeButtonActive: {
    borderColor: Colors.secondary[700],
    backgroundColor: Colors.accent.mintSoft,
  },
  typeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.secondary,
  },
  typeTextActive: {
    color: Colors.secondary[700],
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  stockRowActive: {
    backgroundColor: Colors.secondary[50],
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.sm,
  },
  stockInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  stockSymbol: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  stockName: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 2,
  },
  stockPrice: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.primary,
  },
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.text.muted,
  },
  holdingNote: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  fieldLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border.light,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.text.primary,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.error.main,
  },
  messageText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.success.dark,
  },
  submit: {
    marginTop: Spacing.sm,
  },
});
