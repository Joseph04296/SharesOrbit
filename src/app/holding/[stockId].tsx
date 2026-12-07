import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ChevronLeft, ArrowUpRight, ArrowDownLeft, Coins } from 'lucide-react-native';
import { api } from '@/services';
import { Card, ContentContainer } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { PerformanceChart, StatGrid } from '@/components/portfolio';
import {
  mockPortfolio,
  mockStocks,
  mockHoldingHistory,
  mockDividends,
  mockHoldingTransactions,
  mockInstrumentInfo,
} from '@/services/mockData';

import { Colors, Radius, Spacing, FontFamily } from '@/constants';
import { formatMwk, formatSignedMwk, formatDate } from '@/utils/format';
import { PortfolioPeriod } from '@/types';

type InstructionType = 'buy' | 'sell' | null;

export default function HoldingDetailsScreen() {
  const router = useRouter();
  const { stockId } = useLocalSearchParams<{ stockId: string }>();
  const [period, setPeriod] = useState<PortfolioPeriod>('1Y');
  const [instruction, setInstruction] = useState<InstructionType>(null);
  const [units, setUnits] = useState('');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const holding = mockPortfolio.find((h) => h.stockId === stockId);
  const stock = mockStocks.find((s) => s.id === stockId);
  const history = stockId ? mockHoldingHistory[stockId] : undefined;
  const info = stockId ? mockInstrumentInfo[stockId] : undefined;
  const dividends = mockDividends.filter((d) => d.stockId === stockId);
  const transactions = mockHoldingTransactions.filter((t) => t.stockId === stockId);

  if (!holding || !stock || !history || !info) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Holding not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const value = holding.units * holding.currentPrice;
  const cost = holding.units * holding.averageCost;
  const gain = value - cost;
  const gainPct = (gain / cost) * 100;

  const openInstruction = (type: Exclude<InstructionType, null>) => {
    setInstruction(type);
    setSubmitted(null);
    setError(null);
    setUnits('');
    setPrice(type === 'buy' ? String(stock.price) : String(holding.currentPrice));
  };

  const handleSubmit = async () => {
    if (!instruction) return;
    const type = instruction;
    const u = Number(units);
    const p = Number(price);

    if (!units.trim() || !Number.isInteger(u) || u <= 0) {
      setError('Enter a whole number of units.');
      return;
    }
    if (!price.trim() || !Number.isFinite(p) || p <= 0) {
      setError('Enter a valid price per share.');
      return;
    }
    if (type === 'sell' && u > holding.units) {
      setError(`You hold ${holding.units} units.`);
      return;
    }

    setSubmitting(true);
    try {
      // Instruction is recorded for broker review only — no execution happens here.
      await api.placeOrder({
        type,
        symbol: stock.symbol,
        units: u,
        price: p,
        currency: stock.currency,
      });
      setSubmitted(
        `${type === 'buy' ? 'Buy' : 'Sell'} instruction for ${u} ${stock.symbol} units sent to your broker for review.`,
      );
      setInstruction(null);
      setError(null);
    } catch {
      setError('Unable to submit the instruction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ContentContainer style={styles.content}>
          <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
        >
          <ChevronLeft size={24} color={Colors.text.primary} />
        </Pressable>

        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{holding.symbol.slice(0, 2)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.company}>{holding.name}</Text>
            <Text style={styles.ticker}>{holding.symbol} · MSE (Demo)</Text>
          </View>
          <DemoBadge />
        </View>

        <Card style={styles.valueCard}>
          <Text style={styles.valueLabel}>Holding value</Text>
          <Text style={styles.value}>{formatMwk(value)}</Text>
          <Text
            style={[
              styles.gain,
              { color: gain >= 0 ? Colors.success.main : Colors.error.main },
            ]}
          >
            {gain >= 0 ? '+' : ''}
            {formatMwk(gain)} ({gainPct >= 0 ? '+' : ''}
            {gainPct.toFixed(1)}%) unrealised
          </Text>
          <View style={styles.chartWrap}>
            <PerformanceChart history={history} period={period} onPeriodChange={setPeriod} />
          </View>
        </Card>

        <Card style={styles.statsCard}>
          <StatGrid
            items={[
              { label: 'Units held', value: `${holding.units}` },
              { label: 'Average purchase price', value: formatMwk(holding.averageCost) },
              { label: 'Illustrative market price', value: formatMwk(holding.currentPrice) },
              { label: 'Total invested', value: formatMwk(cost) },
              { label: 'Day change', value: `${stock.change >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%`, tone: stock.change >= 0 ? 'positive' : 'negative' },
              { label: 'Sector', value: info.sector },
            ]}
          />
          <Text style={styles.sampleNote}>{info.description}</Text>
          <Text style={styles.sampleNote}>Illustrative figures — not live market data.</Text>
        </Card>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => openInstruction('buy')}
            accessibilityRole="button"
            accessibilityLabel="Buy instruction"
            style={({ pressed }) => [styles.actionButton, styles.buyButton, pressed && { opacity: 0.85 }]}
          >
            <ArrowUpRight size={18} color={Colors.primary[900]} />
            <Text style={[styles.actionText, styles.buyActionText]}>Buy Instruction</Text>
          </Pressable>
          <Pressable
            onPress={() => openInstruction('sell')}
            accessibilityRole="button"
            accessibilityLabel="Sell instruction"
            style={({ pressed }) => [styles.actionButton, styles.sellButton, pressed && { opacity: 0.85 }]}
          >
            <ArrowDownLeft size={18} color={Colors.text.inverse} />
            <Text style={styles.actionText}>Sell Instruction</Text>
          </Pressable>
        </View>

        {submitted && (
          <View style={styles.submittedBox}>
            <Text style={styles.submittedText}>{submitted}</Text>
          </View>
        )}

        {instruction && (
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>
              {instruction === 'buy' ? 'New buy instruction' : 'New sell instruction'}
            </Text>
            <Text style={styles.formHint}>
              Submitted to your stockbroker for review — no trade is executed by SharesOrbit.
            </Text>
            <Text style={styles.fieldLabel}>Units</Text>
            <TextInput
              style={styles.input}
              value={units}
              onChangeText={setUnits}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={Colors.text.muted}
              accessibilityLabel="Units"
            />
            <Text style={styles.fieldLabel}>Price per share (MWK)</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              accessibilityLabel="Price per share"
            />
            {error ? <Text style={styles.formError}>{error}</Text> : null}
            <View style={styles.formActions}>
              <Pressable
                onPress={() => {
                  setInstruction(null);
                  setError(null);
                }}
                accessibilityRole="button"
                style={styles.formCancel}
              >
                <Text style={styles.formCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                accessibilityRole="button"
                disabled={submitting}
                style={[styles.formSubmit, submitting && { opacity: 0.6 }]}
              >
                <Text style={styles.formSubmitText}>
                  {submitting ? 'Sending…' : 'Submit to Broker'}
                </Text>
              </Pressable>
            </View>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Purchase history</Text>
        <Card style={styles.listCard}>
          {transactions.length === 0 ? (
            <Text style={styles.emptyList}>No transactions recorded yet.</Text>
          ) : (
            transactions.map((t) => (
              <View key={t.id} style={styles.listRow}>
                <View
                  style={[
                    styles.txIcon,
                    { backgroundColor: t.type === 'purchase' ? Colors.primary[50] : Colors.success.light },
                  ]}
                >
                  {t.type === 'purchase' ? (
                    <ArrowUpRight size={15} color={Colors.text.primary} />
                  ) : (
                    <ArrowDownLeft size={15} color={Colors.success.main} />
                  )}
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>
                    {t.type === 'purchase' ? 'Purchase' : 'Sale'} · {t.units} units
                  </Text>
                  <Text style={styles.txDate}>{formatDate(t.date)}</Text>
                </View>
                <Text style={styles.txAmount}>
                  {formatSignedMwk(t.type === 'purchase' ? -t.units * t.price : t.units * t.price)}
                </Text>
              </View>
            ))
          )}
        </Card>

        <Text style={styles.sectionTitle}>Dividend history</Text>
        <Card style={styles.listCard}>
          {dividends.length === 0 ? (
            <Text style={styles.emptyList}>No dividends received for this holding yet.</Text>
          ) : (
            dividends.map((d) => (
              <View key={d.id} style={styles.listRow}>
                <View style={[styles.txIcon, { backgroundColor: Colors.success.light }]}>
                  <Coins size={15} color={Colors.success.main} />
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>Dividend · {formatMwk(d.perShare)}/share</Text>
                  <Text style={styles.txDate}>{formatDate(d.date)}</Text>
                </View>
                <Text style={[styles.txAmount, { color: Colors.success.main }]}>
                  {formatSignedMwk(d.amount)}
                </Text>
              </View>
            ))
          )}
        </Card>

          <Text style={styles.footnote}>
            All figures on this screen are illustrative demonstration data.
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
  content: {
    gap: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: Colors.secondary[700],
  },
  headerInfo: {
    flex: 1,
  },
  company: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: Colors.text.primary,
  },
  ticker: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.muted,
    marginTop: 2,
  },
  valueCard: {
    padding: Spacing.lg - 4,
  },
  valueLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.secondary,
  },
  value: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 36,
    color: Colors.text.primary,
    marginTop: 4,
  },
  gain: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    marginTop: 4,
  },
  chartWrap: {
    marginTop: Spacing.md,
  },
  statsCard: {
    paddingVertical: Spacing.md,
  },
  sampleNote: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.text.muted,
    marginTop: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    height: 48,
    borderRadius: Radius.md,
  },
  buyButton: {
    backgroundColor: Colors.accent.mint,
  },
  sellButton: {
    backgroundColor: Colors.primary[600],
  },
  actionText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.inverse,
  },
  buyActionText: {
    color: Colors.primary[900],
  },
  submittedBox: {
    backgroundColor: Colors.success.light,
    borderRadius: Radius.md,
    padding: Spacing.md - 2,
  },
  submittedText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.success.dark,
  },
  formCard: {
    padding: Spacing.lg - 4,
  },
  formTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.text.primary,
  },
  formHint: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.text.muted,
    marginTop: 4,
  },
  fieldLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.primary,
    marginTop: Spacing.md - 2,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: Radius.md,
    backgroundColor: Colors.background.light,
    height: 46,
    paddingHorizontal: Spacing.sm + 2,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: Colors.text.primary,
  },
  formError: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: Colors.error.main,
    marginTop: 8,
  },
  formActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg - 4,
  },
  formCancel: {
    flex: 1,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCancelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.text.secondary,
  },
  formSubmit: {
    flex: 1.4,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSubmitText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.primary[900],
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    color: Colors.text.primary,
    marginTop: Spacing.xs,
  },
  listCard: {
    paddingVertical: Spacing.xs,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  txIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: Colors.text.primary,
  },
  txDate: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    marginTop: 2,
  },
  txAmount: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.text.primary,
  },
  emptyList: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: Colors.text.muted,
    paddingVertical: Spacing.md,
    textAlign: 'center',
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  missingTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: Colors.text.primary,
  },
  backLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: Colors.secondary[700],
  },
  footnote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: Spacing.sm,
  },
});