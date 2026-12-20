import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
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
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Inbox,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react-native';

import { Button, Card, CompanyLogo, ContentContainer, OrderStatusBadge } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { api, mockPortfolio, mockPortfolioSummary, mockStocks } from '@/services';
import { isSupabaseConfigured } from '@/services/supabase';
import type { Order, Stock } from '@/types';
import { Radius, Spacing } from '@/constants';
import { useThemeStyles, useTheme, type ThemeTokens } from '@/theme';
import { formatMwk, formatOrderRef } from '@/utils/format';

type OrderType = 'buy' | 'sell';
type Step = 'entry' | 'review' | 'confirmation';

function readParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseOrderType(value: string | string[] | undefined): OrderType {
  return readParam(value) === 'sell' ? 'sell' : 'buy';
}

function findStock(stocks: Stock[], symbol: string | undefined): Stock {
  return stocks.find((stock) => stock.symbol.toLowerCase() === symbol?.toLowerCase()) ?? stocks[0] ?? mockStocks[0];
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
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  const [stocks, setStocks] = useState<Stock[]>(mockStocks);
  const [orderType, setOrderType] = useState<OrderType>(initialType);
  const [selectedStock, setSelectedStock] = useState<Stock>(findStock(mockStocks, initialSymbol));
  const [units, setUnits] = useState('');
  const [priceText, setPriceText] = useState(String(findStock(mockStocks, initialSymbol).price));
  const [step, setStep] = useState<Step>('entry');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    void api.getStocks().then((nextStocks) => {
      if (!active || nextStocks.length === 0) return;
      setStocks(nextStocks);
      setSelectedStock((current) => {
        const next = findStock(nextStocks, current.symbol ?? initialSymbol);
        setPriceText((currentPrice) => (currentPrice === String(current.price) ? String(next.price) : currentPrice));
        return next;
      });
    });
    return () => {
      active = false;
    };
  }, [initialSymbol]);

  const holdings = mockPortfolio;
  const heldStocks = useMemo(
    () => stocks.filter((s) => holdings.some((h) => h.stockId === s.id || h.symbol === s.symbol)),
    [stocks, holdings]
  );
  const list = orderType === 'sell' ? heldStocks : stocks;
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
  const canSellSelected = holdings.some((h) => h.stockId === selectedStock.id);

  const unitCount = Number(units);
  const pricePerShare = Number(priceText);
  const hasValidUnits = units.trim() !== '' && Number.isInteger(unitCount) && unitCount > 0;
  const hasValidPrice = priceText.trim() !== '' && Number.isFinite(pricePerShare) && pricePerShare > 0;
  const estimatedTotal = hasValidUnits && hasValidPrice ? unitCount * pricePerShare : 0;
  const valueLabel = orderType === 'sell' ? 'Estimated proceeds' : 'Estimated total';
  const availableBalance = mockPortfolioSummary.availableBalance;
  const positive = effectiveStock.change >= 0;
  const accent = orderType === 'buy' ? colors.accent.mint : colors.accent.cyan;
  const accentSoft = orderType === 'buy' ? colors.accent.mintSoft : colors.accent.cyanSoft;
  const accentBorder = orderType === 'buy' ? colors.accent.mintBorder : colors.accent.cyanBorder;
  const showPicker = pickerOpen;
  const noSellableHoldings = orderType === 'sell' && heldStocks.length === 0;

  const quickAmounts = useMemo(() => {
    if (orderType === 'sell') {
      if (!holding) return [];
      const max = holding.units;
      return [
        { label: '25%', value: Math.max(1, Math.floor(max * 0.25)) },
        { label: '50%', value: Math.max(1, Math.floor(max * 0.5)) },
        { label: '75%', value: Math.max(1, Math.floor(max * 0.75)) },
        { label: 'Max', value: max },
      ];
    }
    return [1, 5, 10, 25, 50].map((value) => ({ label: String(value), value }));
  }, [orderType, holding]);

  const selectStock = (stock: Stock) => {
    setSelectedStock(stock);
    setPriceText(String(stock.price));
    setUnits('');
    setSearch('');
    setPickerOpen(false);
    setError(null);
  };

  const changeType = (next: OrderType) => {
    setOrderType(next);
    setSearch('');
    setPickerOpen(false);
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
    if (orderType === 'buy' && estimatedTotal > availableBalance) {
      return `This order costs ${formatMwk(estimatedTotal)}, above your available balance of ${formatMwk(availableBalance)}.`;
    }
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
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    setError(null);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setStep('review');
  };

  const submit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setStep('entry');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    setSubmitting(true);
    try {
      const order = await api.placeOrder({
        type: orderType,
        symbol: effectiveStock.symbol,
        companyName: effectiveStock.name,
        units: unitCount,
        price: pricePerShare,
        currency: 'MWK',
      });
      setSubmittedOrder(order);
      setStep('confirmation');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (submissionError) {
      const message = submissionError instanceof Error ? submissionError.message : '';
      const roleMismatch = /row-level security|permission denied|violates row/i.test(message);
      setError(
        roleMismatch
          ? 'That account cannot submit instructions. Sign in on the phone with a client account; the broker account is for the admin console.'
          : message || 'Unable to submit the instruction. Please try again.',
      );
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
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
                <ChevronLeft size={20} color={colors.text.primary} />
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
                <ChevronLeft size={20} color={colors.text.primary} />
                <Text style={styles.backText}>Back</Text>
              </Pressable>
            )}

            <View style={styles.eyebrowRow}>
              <View style={[styles.eyebrowDot, { backgroundColor: accent }]} />
              <Text style={[styles.eyebrow, { color: accent }]}>
                {orderType === 'buy' ? 'BUY INSTRUCTION' : 'SELL INSTRUCTION'}
              </Text>
              {step !== 'confirmation' ? (
                <Text style={styles.stepLabel}>{step === 'entry' ? 'Step 1 of 2' : 'Step 2 of 2'}</Text>
              ) : null}
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>
              {step === 'confirmation'
                ? 'Your instruction has been recorded for broker review.'
                : 'Submit a buy or sell instruction to your licensed stockbroker.'}
            </Text>

            <View style={styles.workspacePill}>
              <View
                style={[
                  styles.workspaceDot,
                  { backgroundColor: isSupabaseConfigured ? colors.accent.mint : colors.text.muted },
                ]}
              />
              <Text style={styles.workspaceText}>
                {isSupabaseConfigured ? 'Shared workspace' : 'Local workspace'}
              </Text>
            </View>

            <StepTransition transitionKey={step} reduceMotion={reduceMotion}>
            {step === 'confirmation' && submittedOrder ? (
              <Card style={styles.confirmCard}>
                <View style={styles.successHalo}>
                  <LinearGradient
                    colors={[colors.accent.mintSoft, 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <SuccessMark reduceMotion={reduceMotion} />
                </View>
                <Text style={styles.confirmTitle}>Instruction submitted</Text>
                <Text style={styles.confirmBody}>
                  This instruction has been submitted for broker review. Submission does not guarantee execution.
                </Text>

                <View style={styles.refPill}>
                  <Text style={styles.refLabel}>ORDER REFERENCE</Text>
                  <Text style={styles.refValue}>{formatOrderRef(submittedOrder.id)}</Text>
                </View>

                <View style={styles.receipt}>
                  <View style={styles.summaryBlock}>
                    <SummaryRow label="Company" value={`${effectiveStock.name} (${submittedOrder.symbol})`} />
                    <SummaryRow label="Instruction" value={submittedOrder.type === 'buy' ? 'Buy' : 'Sell'} />
                    <SummaryRow label="Shares" value={String(submittedOrder.units)} />
                    <SummaryRow label="Estimated price" value={formatMwk(submittedOrder.price)} />
                    <SummaryRow label="Date" value={new Date(submittedOrder.date).toLocaleString('en-MW')} />
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Status</Text>
                      <OrderStatusBadge status={submittedOrder.status} />
                    </View>
                  </View>

                  <View style={styles.receiptDivider} />

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>
                      {submittedOrder.type === 'sell' ? 'Estimated proceeds' : 'Estimated total'}
                    </Text>
                    <Text style={[styles.totalValue, { color: colors.accent.mint }]}>
                      {formatMwk(submittedOrder.units * submittedOrder.price)}
                    </Text>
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
              <Card style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={[styles.reviewBadge, { borderColor: accentBorder, backgroundColor: accentSoft }]}>
                    <Text style={[styles.reviewBadgeText, { color: accent }]}>
                      {orderType === 'buy' ? 'BUY' : 'SELL'}
                    </Text>
                  </View>
                  <Text style={styles.reviewStep}>Review</Text>
                </View>

                <View style={styles.reviewHeader}>
                  <CompanyLogo name={effectiveStock.name} symbol={effectiveStock.symbol} size={48} />
                  <View style={styles.reviewHeaderInfo}>
                    <Text style={styles.reviewSymbol}>{effectiveStock.symbol}</Text>
                    <Text style={styles.reviewName}>{effectiveStock.name}</Text>
                  </View>
                  <Text style={styles.reviewPrice}>{formatMwk(effectiveStock.price)}</Text>
                </View>

                <View style={styles.summaryBlock}>
                  <SummaryRow label="Instruction" value={orderType === 'buy' ? 'Buy' : 'Sell'} />
                  <SummaryRow label="Shares" value={String(unitCount)} />
                  <SummaryRow label="Estimated price / share" value={formatMwk(pricePerShare)} />
                </View>

                <View style={styles.receiptDivider} />

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>{valueLabel}</Text>
                  <Text style={[styles.totalValue, { color: accent }]}>{formatMwk(estimatedTotal)}</Text>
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
                <View style={styles.segment}>
                  {(['buy', 'sell'] as const).map((type) => {
                    const active = orderType === type;
                    const sellLocked = type === 'sell' && !canSellSelected;
                    const typeAccent = type === 'buy' ? colors.accent.mint : colors.accent.cyan;
                    const typeSoft = type === 'buy' ? colors.accent.mintSoft : colors.accent.cyanSoft;
                    const Icon = type === 'buy' ? ArrowUpRight : ArrowDownLeft;
                    return (
                      <Pressable
                        key={type}
                        onPress={() => {
                          if (sellLocked) {
                            Alert.alert(
                              'No shares to sell',
                              `You don't own any shares in ${selectedStock.name} yet. Buy shares first, then you can place a sell instruction.`,
                            );
                            return;
                          }
                          changeType(type);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${type === 'buy' ? 'Buy' : 'Sell'} instruction`}
                        accessibilityState={{ selected: active, disabled: sellLocked }}
                        style={({ pressed }) => [
                          styles.segmentItem,
                          active && { backgroundColor: typeSoft },
                          sellLocked && styles.segmentItemDisabled,
                          pressed && !sellLocked && styles.pressed,
                        ]}
                      >
                        <Icon
                          size={17}
                          color={sellLocked ? colors.text.muted : active ? typeAccent : colors.text.muted}
                        />
                        <Text
                          style={[
                            styles.segmentText,
                            active && { color: typeAccent },
                            sellLocked && styles.segmentTextDisabled,
                          ]}
                        >
                          {type === 'buy' ? 'Buy' : 'Sell'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {noSellableHoldings ? (
                  <Card style={styles.emptyCard}>
                    <View style={styles.emptyIcon}>
                      <Inbox size={24} color={colors.accent.cyan} />
                    </View>
                    <Text style={styles.emptyTitle}>Nothing to sell yet</Text>
                    <Text style={styles.emptyBody}>
                      Buy shares first and they will appear here, ready to sell.
                    </Text>
                  </Card>
                ) : (
                <Card style={styles.assetCard}>
                  <View style={styles.assetHeader}>
                    <CompanyLogo name={effectiveStock.name} symbol={effectiveStock.symbol} size={52} />
                    <View style={styles.assetInfo}>
                      <Text style={styles.assetSymbol}>{effectiveStock.symbol}</Text>
                      <Text style={styles.assetName} numberOfLines={1}>{effectiveStock.name}</Text>
                    </View>
                    {list.length > 1 ? (
                      <Pressable
                        onPress={() => setPickerOpen((open) => !open)}
                        accessibilityRole="button"
                        accessibilityLabel={showPicker ? 'Close stock picker' : 'Change stock'}
                        style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}
                      >
                        <Text style={styles.changeButtonText}>{showPicker ? 'Close' : 'Change'}</Text>
                        <ChevronDown
                          size={14}
                          color={colors.text.secondary}
                          style={showPicker ? styles.chevronOpen : undefined}
                        />
                      </Pressable>
                    ) : null}
                  </View>

                  <View style={styles.assetQuote}>
                    <Text style={styles.assetPrice}>{formatMwk(effectiveStock.price)}</Text>
                    <View
                      style={[
                        styles.changePill,
                        { backgroundColor: positive ? colors.success.light : colors.error.light },
                      ]}
                    >
                      <Text
                        style={[
                          styles.changePillText,
                          { color: positive ? colors.success.main : colors.error.main },
                        ]}
                      >
                        {positive ? '▲' : '▼'} {Math.abs(effectiveStock.changePercent).toFixed(2)}% today
                      </Text>
                    </View>
                  </View>

                  <View style={styles.assetMetaRow}>
                    <View style={styles.assetMeta}>
                      <Text style={styles.assetMetaLabel}>
                        {orderType === 'sell' ? 'AVAILABLE TO SELL' : 'BUYING POWER'}
                      </Text>
                      <Text style={styles.assetMetaValue}>
                        {orderType === 'sell'
                          ? `${holding?.units ?? 0} shares`
                          : formatMwk(availableBalance)}
                      </Text>
                    </View>
                    <View style={styles.assetMeta}>
                      <Text style={styles.assetMetaLabel}>EXECUTION</Text>
                      <Text style={styles.assetMetaValue}>Broker review</Text>
                    </View>
                  </View>
                </Card>
                )}

                {!noSellableHoldings && showPicker ? (
                  <Card style={styles.card}>
                    <View style={styles.cardHeaderRow}>
                      <Text style={styles.cardTitle}>
                        {orderType === 'buy' ? 'Choose a company' : 'Choose a holding'}
                      </Text>
                      <View style={styles.countPill}>
                        <Text style={styles.countText}>{filteredList.length}</Text>
                      </View>
                    </View>

                    <View style={styles.searchWrap}>
                          <Search size={17} color={colors.text.muted} />
                          <TextInput
                            style={styles.searchInput}
                            value={search}
                            onChangeText={setSearch}
                            placeholder={orderType === 'buy' ? 'Search companies or tickers' : 'Search holdings'}
                            placeholderTextColor={colors.text.muted}
                            autoCapitalize="characters"
                            accessibilityLabel="Search investments"
                          />
                          {search.length > 0 ? (
                            <Pressable
                              onPress={() => setSearch('')}
                              accessibilityRole="button"
                              accessibilityLabel="Clear search"
                              hitSlop={8}
                            >
                              <X size={16} color={colors.text.muted} />
                            </Pressable>
                          ) : null}
                        </View>

                        {filteredList.length === 0 ? (
                          <Text style={styles.emptyText}>No matching investments found.</Text>
                        ) : (
                          filteredList.map((item) => {
                            const itemHolding = holdings.find((h) => h.stockId === item.id);
                            const selected = item.id === effectiveStock.id;
                            const itemPositive = item.change >= 0;
                            return (
                              <Pressable
                                key={item.id}
                                onPress={() => selectStock(item)}
                                accessibilityRole="button"
                                accessibilityLabel={`Select ${item.symbol}`}
                                accessibilityState={{ selected }}
                                style={({ pressed }) => [
                                  styles.stockRow,
                                  selected && styles.stockRowActive,
                                  pressed && styles.pressed,
                                ]}
                              >
                                <CompanyLogo name={item.name} symbol={item.symbol} size={40} />
                                <View style={styles.stockInfo}>
                                  <Text style={styles.stockSymbol}>{item.symbol}</Text>
                                  <Text style={styles.stockName} numberOfLines={1}>{item.name}</Text>
                                  {orderType === 'sell' && itemHolding ? (
                                    <Text style={styles.holdingMeta}>{itemHolding.units} shares held</Text>
                                  ) : null}
                                </View>
                                <View style={styles.stockRight}>
                                  <Text style={styles.stockPrice}>{formatMwk(item.price)}</Text>
                                  <Text
                                    style={[
                                      styles.stockChange,
                                      { color: itemPositive ? colors.success.main : colors.error.main },
                                    ]}
                                  >
                                    {itemPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
                                  </Text>
                                </View>
                              </Pressable>
                            );
                          })
                        )}
                  </Card>
                ) : null}

                {noSellableHoldings ? null : (
                <Card style={styles.card}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle}>Order details</Text>
                    <Text style={styles.cardMeta}>
                      {orderType === 'buy' ? 'Buy' : 'Sell'} · {effectiveStock.symbol}
                    </Text>
                  </View>

                  <View style={styles.fieldHeader}>
                    <Text style={styles.fieldLabel}>Number of shares</Text>
                    {orderType === 'sell' && holding ? (
                      <Text style={styles.fieldHint}>{holding.units} available</Text>
                    ) : null}
                  </View>
                  <View style={styles.qtyRow}>
                    <Pressable
                      onPress={() => adjustUnits(-1)}
                      accessibilityRole="button"
                      accessibilityLabel="Decrease shares"
                      style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}
                    >
                      <Minus size={18} color={colors.text.primary} />
                    </Pressable>
                    <View style={styles.qtyField}>
                      <TextInput
                        style={styles.qtyInput}
                        value={units}
                        onChangeText={(value) => { setUnits(value.replace(/[^0-9]/g, '')); setError(null); }}
                        keyboardType="number-pad"
                        placeholder="0"
                        placeholderTextColor={colors.text.muted}
                        accessibilityLabel="Number of shares"
                      />
                      <Text style={styles.qtySuffix}>shares</Text>
                    </View>
                    <Pressable
                      onPress={() => adjustUnits(1)}
                      accessibilityRole="button"
                      accessibilityLabel="Increase shares"
                      style={({ pressed }) => [styles.qtyBtn, pressed && styles.pressed]}
                    >
                      <Plus size={18} color={colors.text.primary} />
                    </Pressable>
                  </View>

                  {quickAmounts.length > 0 ? (
                    <View style={styles.quickRow}>
                      {quickAmounts.map((option) => {
                        const active = unitCount === option.value;
                        return (
                          <Pressable
                            key={option.label}
                            onPress={() => { setUnits(String(option.value)); setError(null); }}
                            accessibilityRole="button"
                            accessibilityLabel={`Set ${option.label} shares`}
                            style={({ pressed }) => [
                              styles.quickChip,
                              active && styles.quickChipActive,
                              pressed && styles.pressed,
                            ]}
                          >
                            <Text style={[styles.quickChipText, active && styles.quickChipTextActive]}>
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}

                  <View style={styles.fieldHeader}>
                    <Text style={[styles.fieldLabel, styles.fieldLabelSpaced]}>Price per share</Text>
                  </View>
                  <View style={styles.priceField}>
                    <Text style={styles.pricePrefix}>MWK</Text>
                    <TextInput
                      style={styles.priceInput}
                      value={priceText}
                      onChangeText={(value) => { setPriceText(value); setError(null); }}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor={colors.text.muted}
                      accessibilityLabel="Price per share"
                    />
                  </View>

                  <View style={[styles.estimatePanel, { borderColor: accentBorder }]}>
                    <LinearGradient
                      colors={[accentSoft, 'transparent']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View>
                      <Text style={styles.estimateLabel}>{valueLabel}</Text>
                      <Text style={styles.estimateValue}>
                        {estimatedTotal > 0 ? formatMwk(estimatedTotal) : '—'}
                      </Text>
                    </View>
                    {hasValidUnits ? (
                      <View style={[styles.estimateBadge, { borderColor: accentBorder }]}>
                        <Text style={[styles.estimateBadgeText, { color: accent }]}>× {unitCount}</Text>
                      </View>
                    ) : null}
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

                  <Button title="Review instruction" onPress={goToReview} />
                </Card>
                )}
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
  const styles = useThemeStyles(createStyles);
  const { colors } = useTheme();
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
      <CheckCircle2 size={32} color={colors.accent.mint} />
    </Animated.View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const createStyles = ({ colors, typography }: ThemeTokens) =>
  StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background.main },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.sm, alignSelf: 'flex-start' },
  backText: { ...typography.label, fontSize: 14, lineHeight: 20 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  eyebrowDot: { width: 6, height: 6, borderRadius: 3 },
  eyebrow: { ...typography.labelSmall, fontSize: 11, lineHeight: 14, letterSpacing: 1.4 },
  stepLabel: { marginLeft: 'auto', ...typography.labelSmall, letterSpacing: 0.4, color: colors.text.muted },
  title: { ...typography.screenTitle, fontSize: 24, lineHeight: 30 },
  subtitle: { ...typography.body, fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: Spacing.lg },
  workspacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    backgroundColor: colors.surface.muted,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  workspaceDot: { width: 6, height: 6, borderRadius: 3 },
  workspaceText: { ...typography.labelSmall, fontSize: 10, letterSpacing: 0.6, color: colors.text.muted },

  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface.muted,
    borderRadius: Radius.full,
    padding: 4,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  segmentItem: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentText: { ...typography.button, color: colors.text.secondary },
  segmentItemDisabled: { opacity: 0.38 },
  segmentTextDisabled: { color: colors.text.muted },

  assetCard: { padding: Spacing.lg, marginBottom: Spacing.md },
  assetHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm + 2 },
  assetInfo: { flex: 1 },
  assetSymbol: { ...typography.valueMedium, fontSize: 19, lineHeight: 25 },
  assetName: { ...typography.bodySmall, marginTop: 2 },
  changeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.muted,
  },
  changeButtonText: { ...typography.label, fontSize: 12, lineHeight: 16 },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
  assetQuote: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md },
  assetPrice: { ...typography.valueLarge },
  changePill: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  changePillText: { ...typography.change, fontSize: 12, lineHeight: 16 },
  assetMetaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  assetMeta: { flex: 1 },
  assetMetaLabel: { ...typography.labelSmall, letterSpacing: 0.8, color: colors.text.muted },
  assetMetaValue: { ...typography.valueSmall, fontSize: 14, marginTop: 4 },

  card: { padding: Spacing.lg, marginBottom: Spacing.md },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  cardTitle: { ...typography.sectionTitle, fontSize: 16, lineHeight: 22 },
  cardMeta: { ...typography.labelSmall, color: colors.text.muted, letterSpacing: 0.3 },
  countPill: {
    minWidth: 26,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: colors.surface.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { ...typography.labelSmall, color: colors.text.secondary },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.light,
    paddingHorizontal: Spacing.sm + 4,
    marginBottom: Spacing.xs,
  },
  searchInput: { flex: 1, ...typography.body, fontSize: 14, lineHeight: 20, paddingVertical: 0 },

  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    marginTop: 2,
  },
  stockRowActive: { backgroundColor: colors.accent.mintSoft, borderColor: colors.accent.mintBorder },
  stockInfo: { flex: 1 },
  stockSymbol: { ...typography.valueSmall },
  stockName: { ...typography.caption, marginTop: 2 },
  holdingMeta: { ...typography.labelSmall, color: colors.accent.mint, marginTop: 3 },
  stockRight: { alignItems: 'flex-end' },
  stockPrice: { ...typography.price },
  stockChange: { ...typography.change, fontSize: 11, lineHeight: 15, marginTop: 2 },

  fieldHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.sm },
  fieldLabel: { ...typography.label, fontSize: 13, lineHeight: 18, color: colors.text.secondary, marginBottom: Spacing.xs },
  fieldLabelSpaced: { marginTop: 0 },
  fieldHint: { ...typography.labelSmall, color: colors.accent.mint },

  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  qtyBtn: {
    width: 50,
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyField: {
    flex: 1,
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.light,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  qtyInput: { flex: 1, ...typography.valueMedium, fontSize: 22, lineHeight: 28, textAlign: 'center', paddingVertical: 0 },
  qtySuffix: { ...typography.caption, marginLeft: 4 },

  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm - 2, marginTop: Spacing.sm },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.muted,
  },
  quickChipActive: { borderColor: colors.accent.mintBorder, backgroundColor: colors.accent.mintSoft },
  quickChipText: { ...typography.label, fontSize: 12, lineHeight: 16, color: colors.text.secondary },
  quickChipTextActive: { color: colors.accent.mint },

  priceField: {
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.light,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  pricePrefix: { ...typography.label, color: colors.text.muted, marginRight: Spacing.sm },
  priceInput: { flex: 1, ...typography.valueSmall, fontSize: 17, lineHeight: 22, paddingVertical: 0 },

  estimatePanel: {
    marginTop: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface.muted,
    padding: Spacing.md,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  estimateLabel: { ...typography.labelSmall, letterSpacing: 0.6, color: colors.text.secondary },
  estimateValue: { ...typography.valueLarge, fontSize: 26, lineHeight: 32, marginTop: 4 },
  estimateBadge: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5 },
  estimateBadgeText: { ...typography.labelSmall, fontSize: 11 },

  powerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  powerLabel: { ...typography.bodySmall },
  powerValue: { ...typography.label, color: colors.text.secondary },
  notice: { ...typography.caption, marginTop: Spacing.md, marginBottom: Spacing.md },
  error: { ...typography.bodySmall, color: colors.error.main, marginBottom: Spacing.md },
  actions: { gap: Spacing.sm },
  emptyCard: { padding: Spacing.xl, marginBottom: Spacing.md, alignItems: 'center' },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accent.cyanSoft,
    borderWidth: 1,
    borderColor: colors.accent.cyanBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emptyTitle: { ...typography.sectionTitle, fontSize: 17, lineHeight: 23, textAlign: 'center' },
  emptyBody: { ...typography.body, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 4 },
  pressed: { opacity: 0.72 },
  emptyText: { ...typography.body, fontSize: 14, lineHeight: 20 },

  reviewCard: { padding: Spacing.lg, marginBottom: Spacing.md },
  reviewTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  reviewBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, borderWidth: 1 },
  reviewBadgeText: { ...typography.labelSmall, letterSpacing: 1 },
  reviewStep: { ...typography.labelSmall, letterSpacing: 0.6, color: colors.text.muted },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  reviewHeaderInfo: { flex: 1 },
  reviewSymbol: { ...typography.valueMedium, fontSize: 20, lineHeight: 26 },
  reviewName: { ...typography.bodySmall, marginTop: 2 },
  reviewPrice: { ...typography.price, fontSize: 15, lineHeight: 20 },
  summaryBlock: { gap: Spacing.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.md, paddingVertical: 4 },
  summaryLabel: { ...typography.body, fontSize: 14, lineHeight: 20 },
  summaryValue: { ...typography.price, fontSize: 14, lineHeight: 20, textAlign: 'right', flexShrink: 1 },
  receiptDivider: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.border.light, marginVertical: Spacing.md },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  totalLabel: { ...typography.label, color: colors.text.secondary },
  totalValue: { ...typography.valueLarge },

  confirmCard: { padding: Spacing.lg, marginBottom: Spacing.md, alignItems: 'center' },
  successHalo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    backgroundColor: colors.surface.muted,
    borderWidth: 1,
    borderColor: colors.accent.mintBorder,
    overflow: 'hidden',
  },
  successIcon: { width: 62, height: 62, borderRadius: 31, backgroundColor: colors.accent.mintSoft, alignItems: 'center', justifyContent: 'center' },
  confirmTitle: { ...typography.h2, textAlign: 'center' },
  confirmBody: { ...typography.body, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: Spacing.sm },
  refPill: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.surface.muted,
    alignItems: 'center',
    minWidth: 200,
  },
  refLabel: { ...typography.labelSmall, letterSpacing: 1, color: colors.text.muted },
  refValue: { ...typography.valueSmall, marginTop: 2 },
  receipt: { width: '100%', marginTop: Spacing.md },
  confirmActions: { width: '100%', gap: Spacing.sm, marginTop: Spacing.lg },
  linkAction: { alignItems: 'center', paddingVertical: Spacing.sm },
  linkActionText: { ...typography.link, fontSize: 14 },
  });
