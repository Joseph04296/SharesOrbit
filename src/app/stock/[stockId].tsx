import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ChevronLeft, ArrowUpRight, Star } from 'lucide-react-native';
import { Card, ContentContainer } from '@/components';
import { DemoBadge } from '@/components/dashboard';
import { PerformanceChart, StatGrid } from '@/components/portfolio';
import { api } from '@/services';
import {
  mockStocks,
  mockStockHistories,
  mockInstrumentInfo,
} from '@/services/mockData';
import { watchlistStore } from '@/services/watchlist';
import { Colors, Radius, Spacing, FontFamily } from '@/constants';
import { formatMwk } from '@/utils/format';
import { PortfolioPeriod } from '@/types';

export default function StockDetailScreen() {
  const router = useRouter();
  const { stockId } = useLocalSearchParams<{ stockId: string }>();
  const [period, setPeriod] = useState<PortfolioPeriod>('3M');
  const [watched, setWatched] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [units, setUnits] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!stockId) return;
    let active = true;
    watchlistStore.get().then((saved) => {
      if (active) setWatched(saved.includes(stockId));
    });
    return () => {
      active = false;
    };
  }, [stockId]);

  const toggleWatch = async () => {
    if (!stockId) return;
    const next = !watched;
    setWatched(next);
    const saved = await watchlistStore.get();
    const updated = next
      ? Array.from(new Set([...saved, stockId]))
      : saved.filter((id) => id !== stockId);
    await watchlistStore.set(updated);
  };

  const stock = mockStocks.find((s) => s.id === stockId);
  const history = stockId ? mockStockHistories[stockId] : undefined;
  const info = stockId ? mockInstrumentInfo[stockId] : undefined;

  if (!stock || !history || !info) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Company not found</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.backLink}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const positive = stock.change >= 0;

  const handleBuyInstruction = async () => {
    const u = Number(units);
    if (!units.trim() || !Number.isInteger(u) || u <= 0) {
      setError('Enter a whole number of units you would like to buy.');
      return;
    }

    setSubmitting(true);
    try {
      // Instruction only — sent to the broker for review, nothing executes here.
      await api.placeOrder({
        type: 'buy',
        symbol: stock.symbol,
        units: u,
        price: stock.price,
        currency: stock.currency,
      });
      setShowForm(false);
      setUnits('');
      setError(null);
      setSubmitted(
        `Buy instruction for ${u} ${stock.symbol} units at ${formatMwk(stock.price)} sent to your broker for review.`,
      );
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
          <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.6 }]}
          >
            <ChevronLeft size={24} color={Colors.text.primary} />
          </Pressable>
          <Pressable
            onPress={() => void toggleWatch()}
            accessibilityRole="button"
            accessibilityLabel={watched ? 'Remove from watchlist' : 'Add to watchlist'}
            style={({ pressed }) => [styles.watchButton, watched && styles.watchButtonActive, pressed && { opacity: 0.6 }]}
          >
            <Star
              size={18}
              color={watched ? Colors.secondary[700] : Colors.text.muted}
              fill={watched ? Colors.secondary[700] : 'transparent'}
            />
          </Pressable>
        </View>

        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{stock.symbol.slice(0, 2)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.company}>{stock.name}</Text>
            <Text style={styles.ticker}>{stock.symbol} · {info.sector} · MSE (Demo)</Text>
          </View>
        </View>

        <Card style={styles.priceCard}>
          <View style={styles.priceHeader}>
            <Text style={styles.price}>{formatMwk(stock.price)}</Text>
            <View
              style={[
                styles.changePill,
                { backgroundColor: positive ? Colors.success.light : Colors.error.light },
              ]}
            >
              <Text
                style={[
                  styles.changeText,
                  { color: positive ? Colors.success.main : Colors.error.main },
                ]}
              >
                {positive ? '+' : ''}
                {formatMwk(stock.change)} ({stock.changePercent >= 0 ? '+' : ''}
                {stock.changePercent.toFixed(2)}%) today
              </Text>
            </View>
            <DemoBadge />
          </View>
          <PerformanceChart history={history} period={period} onPeriodChange={setPeriod} />
        </Card>

        <Card style={styles.statsCard}>
          <StatGrid
            items={[
              { label: 'Illustrative price', value: formatMwk(stock.price) },
              { label: 'Sector', value: info.sector },
            ]}
          />
          <Text style={styles.sampleNote}>{info.description}</Text>
          <Text style={styles.sampleNote}>Illustrative figures — not live market data.</Text>
        </Card>

        <Pressable
          onPress={() => {
            setShowForm((v) => !v);
            setSubmitted(null);
            setError(null);
          }}
          accessibilityRole="button"
          accessibilityLabel="Create buy instruction"
          style={({ pressed }) => [styles.buyButton, pressed && { opacity: 0.85 }]}
        >
          <ArrowUpRight size={18} color={Colors.primary[900]} />
          <Text style={styles.buyButtonText}>Buy Instruction</Text>
        </Pressable>

        {submitted && (
          <View style={styles.submittedBox}>
            <Text style={styles.submittedText}>{submitted}</Text>
          </View>
        )}

        {showForm && (
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>New buy instruction</Text>
            <Text style={styles.formHint}>
              At the illustrative price of {formatMwk(stock.price)} per share. Submitted to
              your stockbroker for review — no trade is executed by SharesOrbit.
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
            {error ? <Text style={styles.formError}>{error}</Text> : null}
            <View style={styles.formActions}>
              <Pressable
                onPress={() => setShowForm(false)}
                accessibilityRole="button"
                style={styles.formCancel}
              >
                <Text style={styles.formCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleBuyInstruction}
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  watchButtonActive: {
    backgroundColor: Colors.accent.mintSoft,
    borderColor: Colors.accent.mint,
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
  priceCard: {
    padding: Spacing.lg - 4,
  },
  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
  },
  price: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: Colors.text.primary,
  },
  changePill: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  changeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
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
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    minHeight: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.accent.mint,
  },
  buyButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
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