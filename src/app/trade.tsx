import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Minus, Plus, CheckCircle2 } from 'lucide-react-native';

import { Button, Card, CompanyLogo, ContentContainer, OrderStatusBadge } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { api, mockPortfolio, mockPortfolioSummary, mockStocks } from '@/services';
import type { Order, Stock } from '@/types';
import { Colors, FontFamily, Radius, Spacing } from '@/constants';
import { formatMwk, formatOrderRef } from '@/utils/format';

type OrderType = 'buy' | 'sell';
type Step = 'entry' | 'review' | 'confirmation';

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

export default function TradeScreen() {
  const params = useLocalSearchParams<{ type?: string; symbol?: string }>();
  const paramsKey = `${readParam(params.type) ?? ''}|${readParam(params.symbol) ?? ''}`;

  return (
    <TradeFlow
      key={paramsKey}
      initialType={parseOrderType(params.type)}
      initialSymbol={readParam(params.symbol)}
    />
  );
}

function TradeFlow({
  initialType,
  initialSymbol,
}: {
  initialType: OrderType;
  initialSymbol?: string;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const [orderType, setOrderType] = useState<OrderType>(initialType);
  const [selectedStock, setSelectedStock] = useState<Stock>(findStock(initialSymbol));
  const [units, setUnits] = useState('');
  const [priceText, setPriceText] = useState(String(findStock(initialSymbol).price));
  const [step, setStep] = useState<Step>('entry');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState('');

  const holdings = mockPortfolio;
  const heldStocks = useMemo(
    () => mockStocks.filter((s) => holdings.some((h) => h.stockId === s.id)),
    [holdings]
  );
  const list = orderType === 'sell' ? heldStocks : mockStocks;
  const filteredList = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return list;
    return list.filter((item) =>
      `${item.symbol} ${item.name}`.toLowerCase().includes(query)
    );
  }, [list, search]);
  const selectedHolding = holdings.find((h) => h.stockId === selectedStock.id);

  // If sell mode and selected stock isn't held, pick first held stock.
  const effectiveStock =
    orderType === 'sell' && !selectedHolding ? (heldStocks[0] ?? selectedStock) : selectedStock;
  const holding = holdings.find((h) => h.stockId === effectiveStock.id);

  const unitCount = Number(units);
  const pricePerShare = Number(priceText);
  const hasValidUnits = units.trim() !== '' && Number.isInteger(unitCount) && unitCount > 0;
  const hasValidPrice = priceText.trim() !== '' && Number.isFinite(pricePerShare) && pricePerShare > 0;
  const estimatedTotal = hasValidUnits && hasValidPrice ? unitCount * pricePerShare : 0;
  const valueLabel = orderType === 'sell' ? 'Estimated proceeds' : 'Estimated total';
  const availableBalance = mockPortfolioSummary.availableBalance;

  const selectStock = (stock: Stock) => {
    setSelectedStock(stock);
    setPriceText(String(stock.price));
    setUnits('');
    setSearch('');
    setError(null);
  };

  const changeType = (next: OrderType) => {
    setOrderType(next);
    setSearch('');
    setError(null);
    setStep('entry');
    if (next === 'sell') {
      const held = holdings.find((h) => h.stockId === effectiveStock.id);
      const nextStock = held ? effectiveStock : (heldStocks[0] ?? effectiveStock);
      setSelectedStock(nextStock);
      setPriceText(String(nextStock.price));
    } else {
      setPriceText(String(effectiveStock.price));
    }
  };

  const adjustUnits = (delta: number) => {
    const next = Math.max(0, (Number.isInteger(unitCount) ? unitCount : 0) + delta);
    setUnits(next === 0 ? '' : String(next));
    setError(null);
  };

  const validate = () => {
    if (!hasValidUnits) return 'Enter a whole number of shares.';
    if (!hasValidPrice) return 'Enter a valid price per share.';
    if (orderType === 'sell' && !holding) return `You do not hold ${effectiveStock.symbol} shares.`;
    if (orderType === 'sell' && holding && unitCount > holding.units) {
      return `You only hold ${holding.units} ${effectiveStock.symbol} shares.`;
    }
    return null;
  };

  const goToReview = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setStep('review');
  };

  const submit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setStep('entry');
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.placeOrder({
        type: orderType,
        symbol: effectiveStock.symbol,
        units: unitCount,
        price: pricePerShare,
        currency: 'MWK',
      });
      setSubmittedOrder(order);
      setStep('confirmation');
    } catch {
      setError('Unable to submit the instruction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setUnits('');
    setError(null);
    setSubmittedOrder(null);
    setStep('entry');
  };

  const title = orderType === 'buy' ? 'Buy Shares' : 'Sell Shares';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <ContentContainer maxWidth={860}>
            {step !== 'entry' ? (
              <Pressable
                onPress={() => (step === 'confirmation' ? reset() : setStep('entry'))}
                accessibilityRole="button"
                accessibilityLabel="Back"
                style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
              >
                <ChevronLeft size={20} color={Colors.text.primary} />
                <Text style={styles.backText}>{step === 'confirmation' ? 'New instruction' : 'Edit instruction'}</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  if (router.canGoBack()) router.back();
                  else router.replace('/home');
                }}
                accessibilityRole="button"
                accessibilityLabel="Close trade"
                style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
              >
                <ChevronLeft size={20} color={Colors.text.primary} />
                <Text style={styles.backText}>Back</Text>
              </Pressable>
            )}

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
              {step === 'confirmation'
                ? 'Your instruction has been recorded for broker review.'
                : 'Submit a buy or sell instruction to your licensed stockbroker.'}
            </Text>

            <StepTransition transitionKey={step} reduceMotion={reduceMotion}>

            {step === 'confirmation' && submittedOrder ? (
              <Card style={styles.confirmCard}>
                <SuccessMark reduceMotion={reduceMotion} />
                <Text style={styles.confirmTitle}>Instruction submitted</Text>
                <Text style={styles.confirmBody}>
                  This instruction has been submitted for broker review. Submission does not guarantee execution.
                </Text>

                <View style={styles.summaryBlock}>
                  <SummaryRow label="Reference" value={formatOrderRef(submittedOrder.id)} />
                  <SummaryRow label="Company" value={`${effectiveStock.name} (${submittedOrder.symbol})`} />
                  <SummaryRow label="Instruction" value={submittedOrder.type === 'buy' ? 'Buy' : 'Sell'} />
                  <SummaryRow label="Shares" value={String(submittedOrder.units)} />
                  <SummaryRow label="Estimated price" value={formatMwk(submittedOrder.price)} />
                  <SummaryRow
                    label={submittedOrder.type === 'sell' ? 'Estimated proceeds' : 'Estimated total'}
                    value={formatMwk(submittedOrder.units * submittedOrder.price)}
                  />
                  <SummaryRow label="Date" value={new Date(submittedOrder.date).toLocaleString('en-MW')} />
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Status</Text>
                    <OrderStatusBadge status={submittedOrder.status} />
                  </View>
                </View>

                <View style={styles.confirmActions}>
                  <Button
                    title="View orders"
                    onPress={() => {
                      reset();
                      router.replace({ pathname: '/portfolio', params: { tab: 'orders' } });
                    }}
                  />
                  <Button
                    title="Return home"
                    variant="secondary"
                    onPress={() => {
                      reset();
                      router.replace('/home');
                    }}
                  />
                  <Pressable onPress={reset} style={({ pressed }) => [styles.linkAction, pressed && styles.pressed]}>
                    <Text style={styles.linkActionText}>Create another instruction</Text>
                  </Pressable>
                </View>
              </Card>
            ) : null}

            {step === 'review' ? (
              <Card style={styles.card}>
                <Text style={styles.cardTitle}>Review instruction</Text>
                <View style={styles.reviewHeader}>
                  <CompanyLogo name={effectiveStock.name} symbol={effectiveStock.symbol} size={48} />
                  <View style={styles.reviewHeaderInfo}>
                    <Text style={styles.reviewSymbol}>{effectiveStock.symbol}</Text>
                    <Text style={styles.reviewName}>{effectiveStock.name}</Text>
                  </View>
                </View>

                <View style={styles.summaryBlock}>
                  <SummaryRow label="Instruction" value={orderType === 'buy' ? 'Buy' : 'Sell'} />
                  <SummaryRow label="Shares" value={String(unitCount)} />
                  <SummaryRow label="Estimated price / share" value={formatMwk(pricePerShare)} />
                  <SummaryRow label={valueLabel} value={formatMwk(estimatedTotal)} valueAccent />
                </View>

                <Text style={styles.notice}>
                  This instruction will be submitted to your stockbroker for review and processing. Submission does not guarantee execution.
                </Text>

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <View style={styles.actions}>
                  <Button title={submitting ? 'Submitting...' : 'Submit instruction'} onPress={submit} loading={submitting} />
                  <Button title="Edit instruction" variant="secondary" onPress={() => setStep('entry')} disabled={submitting} />
                </View>
              </Card>
            ) : null}

            {step === 'entry' ? (
              <>
                <Card style={styles.card}>
                  <Text style={styles.cardTitle}>Instruction type</Text>
                  <View style={styles.typeRow}>
                    {(['buy', 'sell'] as const).map((type) => (
                      <Pressable
                        key={type}
                        onPress={() => changeType(type)}
                        accessibilityRole="button"
                        accessibilityLabel={`${type === 'buy' ? 'Buy' : 'Sell'} instruction`}
                        accessibilityState={{ selected: orderType === type }}
                        style={({ pressed }) => [styles.typeButton, orderType === type && styles.typeButtonActive, pressed && styles.pressed]}
                      >
                        <Text style={[styles.typeText, orderType === type && styles.typeTextActive]}>
                          {type === 'buy' ? 'Buy' : 'Sell'}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </Card>

                <Card style={styles.card}>
                  <Text style={styles.cardTitle}>{orderType === 'buy' ? 'Select stock' : 'Select holding'}</Text>
                  {orderType === 'sell' && heldStocks.length === 0 ? (
                    <Text style={styles.emptyText}>You have no holdings available to submit a sell instruction for.</Text>
                  ) : (
                    <>
                      <TextInput
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        placeholder={orderType === 'buy' ? 'Search companies or tickers' : 'Search holdings'}
                        placeholderTextColor={Colors.text.muted}
                        autoCapitalize="characters"
                        accessibilityLabel="Search investments"
                      />
                      {filteredList.length === 0 ? (
                        <Text style={styles.emptyText}>No matching investments found.</Text>
                      ) : (
                        filteredList.map((item) => {
                          const itemHolding = holdings.find((h) => h.stockId === item.id);
                          const selected = item.id === effectiveStock.id;
                          return (
                            <Pressable
                              key={item.id}
                              onPress={() => selectStock(item)}
                              accessibilityRole="button"
                              accessibilityLabel={`Select ${item.symbol}`}
                              accessibilityState={{ selected }}
                              style={({ pressed }) => [styles.stockRow, selected && styles.stockRowActive, pressed && styles.pressed]}
                            >
                              <CompanyLogo name={item.name} symbol={item.symbol} size={40} />
                              <View style={styles.stockInfo}>
                                <Text style={styles.stockSymbol}>{item.symbol}</Text>
                                <Text style={styles.stockName} numberOfLines={1}>{item.name}</Text>
                                {orderType === 'sell' && itemHolding ? (
                                  <Text style={styles.holdingMeta}>{itemHolding.units} shares held</Text>
                                ) : null}
                              </View>
                              <Text style={styles.stockPrice}>{formatMwk(item.price)}</Text>
                            </Pressable>
                          );
                        })
                      )}
                    </>
                  )}
                </Card>

                <Card style={styles.card}>
                  <View style={styles.selectedHeader}>
                    <CompanyLogo name={effectiveStock.name} symbol={effectiveStock.symbol} size={44} />
                    <View style={styles.selectedInfo}>
                      <Text style={styles.selectedSymbol}>{effectiveStock.symbol}</Text>
                      <Text style={styles.selectedName}>{effectiveStock.name}</Text>
                    </View>
                    <View style={styles.priceTag}>
                      <Text style={styles.priceTagLabel}>Price</Text>
                      <Text style={styles.priceTagValue}>{formatMwk(effectiveStock.price)}</Text>
                    </View>
                  </View>

                  {orderType === 'sell' && holding ? (
                    <Text style={styles.holdingNote}>Available: {holding.units} shares</Text>
                  ) : null}

                  <Text style={styles.fieldLabel}>Number of shares</Text>
                  <View style={styles.qtyRow}>
                    <Pressable onPress={() => adjustUnits(-1)} accessibilityRole="button" accessibilityLabel="Decrease shares" style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
                      <Minus size={18} color={Colors.text.primary} />
                    </Pressable>
                    <TextInput
                      style={styles.qtyInput}
                      value={units}
                      onChangeText={(value) => { setUnits(value.replace(/[^0-9]/g, '')); setError(null); }}
                      keyboardType="number-pad"
                      placeholder="0"
                      placeholderTextColor={Colors.text.muted}
                      accessibilityLabel="Number of shares"
                    />
                    <Pressable onPress={() => adjustUnits(1)} accessibilityRole="button" accessibilityLabel="Increase shares" style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}>
                      <Plus size={18} color={Colors.text.primary} />
                    </Pressable>
                  </View>

                  <Text style={styles.fieldLabel}>Price per share (MWK)</Text>
                  <TextInput
                    style={styles.input}
                    value={priceText}
                    onChangeText={(value) => { setPriceText(value); setError(null); }}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={Colors.text.muted}
                    accessibilityLabel="Price per share"
                  />

                  <View style={styles.estimateBox}>
                    <Text style={styles.estimateLabel}>{valueLabel}</Text>
                    <Text style={styles.estimateValue}>{estimatedTotal > 0 ? formatMwk(estimatedTotal) : '—'}</Text>
                  </View>

                  {orderType === 'buy' ? (
                    <View style={styles.powerRow}>
                      <Text style={styles.powerLabel}>Available buying power</Text>
                      <Text style={styles.powerValue}>{formatMwk(availableBalance)}</Text>
                    </View>
                  ) : null}

                  <Text style={styles.notice}>
                    Illustrative price — adjust it if your broker quotes a different price. This
                    instruction is submitted for broker review; SharesOrbit does not execute trades.
                  </Text>

                  {error ? <Text style={styles.error}>{error}</Text> : null}

                  <Button title="Review instruction" onPress={goToReview} disabled={orderType === 'sell' && heldStocks.length === 0} />
                </Card>
              </>
            ) : null}
            </StepTransition>
          </ContentContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function StepTransition({
  transitionKey,
  reduceMotion,
  children,
}: {
  transitionKey: string;
  reduceMotion: boolean;
  children: ReactNode;
}) {
  const [opacity] = useState(() => new Animated.Value(1));
  const [translateY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    opacity.setValue(0);
    translateY.setValue(12);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [transitionKey, reduceMotion, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

function SuccessMark({ reduceMotion }: { reduceMotion: boolean }) {
  const [scale] = useState(() => new Animated.Value(reduceMotion ? 1 : 0.6));

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    scale.setValue(0.6);
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 14,
      bounciness: 8,
    }).start();
  }, [reduceMotion, scale]);

  return (
    <Animated.View style={[styles.successIcon, { transform: [{ scale }] }]}>
      <CheckCircle2 size={34} color={Colors.accent.mint} />
    </Animated.View>
  );
}

function SummaryRow({ label, value, valueAccent }: { label: string; value: string; valueAccent?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, valueAccent && styles.summaryValueAccent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background.main },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.sm, alignSelf: 'flex-start' },
  backText: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.text.primary },
  title: { fontFamily: FontFamily.semiBold, fontSize: 28, lineHeight: 34, color: Colors.text.primary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.text.secondary, marginTop: 4, marginBottom: Spacing.lg },
  card: { padding: Spacing.lg, marginBottom: Spacing.md },
  cardTitle: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.text.secondary, marginBottom: Spacing.md },
  typeRow: { flexDirection: 'row', gap: Spacing.sm },
  typeButton: { flex: 1, minHeight: 46, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border.default, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface.muted },
  typeButtonActive: { borderColor: Colors.accent.mint, backgroundColor: Colors.accent.mintSoft },
  typeText: { fontFamily: FontFamily.medium, fontSize: 15, color: Colors.text.secondary },
  typeTextActive: { color: Colors.accent.mint },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm + 2, paddingVertical: Spacing.sm + 4, borderTopWidth: 1, borderTopColor: Colors.border.light },
  searchInput: { height: 44, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border.default, backgroundColor: Colors.background.light, paddingHorizontal: Spacing.md, fontFamily: FontFamily.regular, fontSize: 14, color: Colors.text.primary, marginBottom: Spacing.sm },
  stockRowActive: { backgroundColor: Colors.accent.mintSoft, marginHorizontal: -Spacing.sm, paddingHorizontal: Spacing.sm, borderRadius: Radius.sm, borderTopColor: 'transparent' },
  stockInfo: { flex: 1 },
  stockSymbol: { fontFamily: FontFamily.semiBold, fontSize: 15, color: Colors.text.primary },
  stockName: { fontFamily: FontFamily.regular, fontSize: 12, color: Colors.text.muted, marginTop: 2 },
  holdingMeta: { fontFamily: FontFamily.medium, fontSize: 11, color: Colors.accent.mint, marginTop: 4 },
  stockPrice: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.text.secondary },
  selectedHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm + 2, marginBottom: Spacing.md },
  selectedInfo: { flex: 1 },
  selectedSymbol: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.text.primary },
  selectedName: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.text.muted, marginTop: 2 },
  priceTag: { alignItems: 'flex-end' },
  priceTagLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: Colors.text.muted },
  priceTagValue: { fontFamily: FontFamily.semiBold, fontSize: 14, color: Colors.text.primary, marginTop: 2 },
  holdingNote: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.accent.mint, marginBottom: Spacing.md },
  fieldLabel: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.text.secondary, marginBottom: Spacing.xs, marginTop: Spacing.sm },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  qtyBtn: { width: 48, height: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border.default, backgroundColor: Colors.surface.muted, alignItems: 'center', justifyContent: 'center' },
  qtyInput: { flex: 1, height: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border.default, backgroundColor: Colors.background.light, paddingHorizontal: Spacing.md, fontFamily: FontFamily.semiBold, fontSize: 22, color: Colors.text.primary, textAlign: 'center' },
  input: { height: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border.default, backgroundColor: Colors.background.light, paddingHorizontal: Spacing.md, fontFamily: FontFamily.medium, fontSize: 16, color: Colors.text.primary },
  estimateBox: { marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border.light, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  estimateLabel: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.text.secondary },
  estimateValue: { fontFamily: FontFamily.semiBold, fontSize: 24, color: Colors.text.primary },
  powerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  powerLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.text.muted },
  powerValue: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.text.secondary },
  notice: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18, color: Colors.text.muted, marginTop: Spacing.md, marginBottom: Spacing.md },
  error: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: Colors.error.main, marginBottom: Spacing.md },
  actions: { gap: Spacing.sm },
  pressed: { opacity: 0.72 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border.light },
  reviewHeaderInfo: { flex: 1 },
  reviewSymbol: { fontFamily: FontFamily.semiBold, fontSize: 20, color: Colors.text.primary },
  reviewName: { fontFamily: FontFamily.regular, fontSize: 13, color: Colors.text.muted, marginTop: 2 },
  summaryBlock: { gap: Spacing.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.md, paddingVertical: 4 },
  summaryLabel: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.text.secondary },
  summaryValue: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.text.primary, textAlign: 'right', flexShrink: 1 },
  summaryValueAccent: { fontFamily: FontFamily.semiBold, fontSize: 18, color: Colors.accent.mint },
  confirmCard: { padding: Spacing.lg, marginBottom: Spacing.md, alignItems: 'center' },
  successIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.accent.mintSoft, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  confirmTitle: { fontFamily: FontFamily.semiBold, fontSize: 24, color: Colors.text.primary, textAlign: 'center' },
  confirmBody: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.text.secondary, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.lg },
  confirmActions: { width: '100%', gap: Spacing.sm, marginTop: Spacing.lg },
  linkAction: { alignItems: 'center', paddingVertical: Spacing.sm },
  linkActionText: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.accent.mint },
  emptyText: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: Colors.text.secondary },
});
