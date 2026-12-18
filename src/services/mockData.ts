import { PerformancePoint, DividendPayment, HoldingTransaction, InstrumentInfo, PortfolioSummary, MarketIndex, AllocationSlice, Activity, Order, Transaction, AppNotification, Statement, Stock, PortfolioHolding, User } from '@/types';

export const mockUser: User = {
  id: 'usr-001',
  fullName: 'Joseph Kamwendo',
  email: 'joseph.kamwendo@sharesorbit.mw',
  accountNumber: 'MW-IL-004821',
};

export const mockStocks: Stock[] = [
  {
    id: 'stk-001',
    symbol: 'NBM',
    name: 'National Bank of Malawi',
    price: 7250,
    change: 125,
    changePercent: 1.75,
    currency: 'MWK',
  },
  {
    id: 'stk-002',
    symbol: 'ILLOVO',
    name: 'Illovo Sugar Malawi',
    price: 3450,
    change: -60,
    changePercent: -1.71,
    currency: 'MWK',
  },
  {
    id: 'stk-003',
    symbol: 'SUNBIRD',
    name: 'Sunbird Tourism',
    price: 1180,
    change: 35,
    changePercent: 3.06,
    currency: 'MWK',
  },
  {
    id: 'stk-004',
    symbol: 'STANDARD',
    name: 'Standard Bank Malawi',
    price: 12980,
    change: 0,
    changePercent: 0,
    currency: 'MWK',
  },
  {
    id: 'stk-005',
    symbol: 'MPICO',
    name: 'Malawi Property Investment',
    price: 1740,
    change: 20,
    changePercent: 1.16,
    currency: 'MWK',
  },
  {
    id: 'stk-006',
    symbol: 'PRESS',
    name: 'Press Corporation Limited',
    price: 2480,
    change: 45,
    changePercent: 1.85,
    currency: 'MWK',
  },
  {
    id: 'stk-007',
    symbol: 'FDHB',
    name: 'First Discount House',
    price: 435,
    change: 10,
    changePercent: 2.35,
    currency: 'MWK',
  },
  {
    id: 'stk-008',
    symbol: 'TNM',
    name: 'TNM plc',
    price: 82,
    change: 1.5,
    changePercent: 1.86,
    currency: 'MWK',
  },
];

export const mockMarketIndex: MarketIndex = {
  name: 'MSE All-Share',
  value: 12480.5,
  change: 92.3,
  changePercent: 0.74,
};

export const mockAllocation: AllocationSlice[] = [
  { label: 'Financials', percent: 45, color: '#00E8BA' },
  { label: 'Consumer Goods', percent: 25, color: '#75F7FF' },
  { label: 'Property', percent: 20, color: '#00A88F' },
  { label: 'Tourism', percent: 10, color: '#676F74' },
];

export const mockActivities: Activity[] = [
  {
    id: 'act-001',
    type: 'dividend',
    title: 'Dividend received — NBM',
    date: '2026-11-24T09:00:00Z',
    amount: 45000,
    currency: 'MWK',
    status: 'completed',
  },
  {
    id: 'act-002',
    type: 'purchase',
    title: 'Share purchase — SUNBIRD',
    date: '2026-11-21T10:30:00Z',
    amount: -120000,
    currency: 'MWK',
    status: 'completed',
  },
  {
    id: 'act-003',
    type: 'sale',
    title: 'Share sale — ILLOVO',
    date: '2026-11-18T14:15:00Z',
    amount: 96000,
    currency: 'MWK',
    status: 'pending',
  },
  {
    id: 'act-004',
    type: 'statement',
    title: 'Account statement generated',
    date: '2026-11-15T08:00:00Z',
    amount: null,
    currency: 'MWK',
    status: 'completed',
  },
];

export const mockOrders: Order[] = [
  {
    id: 'ord-001',
    type: 'buy',
    symbol: 'SUNBIRD',
    units: 100,
    price: 1180,
    currency: 'MWK',
    status: 'pending',
    date: '2026-11-21T10:30:00Z',
  },
  {
    id: 'ord-002',
    type: 'sell',
    symbol: 'ILLOVO',
    units: 25,
    price: 3450,
    currency: 'MWK',
    status: 'executed',
    date: '2026-11-18T14:15:00Z',
  },
  {
    id: 'ord-003',
    type: 'buy',
    symbol: 'NBM',
    units: 120,
    price: 6800,
    currency: 'MWK',
    status: 'executed',
    date: '2026-10-14T10:30:00Z',
  },
];

export const mockTransactions: Transaction[] = [
  {
    id: 'tx-001',
    type: 'buy',
    symbol: 'NBM',
    units: 500,
    price: 6800,
    currency: 'MWK',
    date: '2025-12-01T10:00:00Z',
  },
  {
    id: 'tx-002',
    type: 'buy',
    symbol: 'SUNBIRD',
    units: 2000,
    price: 1050,
    currency: 'MWK',
    date: '2025-08-12T10:00:00Z',
  },
  {
    id: 'tx-003',
    type: 'sell',
    symbol: 'ILLOVO',
    units: 25,
    price: 3450,
    currency: 'MWK',
    date: '2026-11-18T14:15:00Z',
  },
];

export const mockNotifications: AppNotification[] = [
  {
    id: 'ntf-001',
    title: 'Dividend credited',
    body: 'Your NBM dividend of MWK 45,000 has been credited to your account.',
    date: '2026-11-24T09:00:00Z',
    read: false,
  },
  {
    id: 'ntf-002',
    title: 'Order under review',
    body: 'Your sell instruction for ILLOVO is being reviewed by your broker.',
    date: '2026-11-18T14:20:00Z',
    read: false,
  },
  {
    id: 'ntf-003',
    title: 'Statement ready',
    body: 'Your October account statement is available to download.',
    date: '2026-11-15T08:00:00Z',
    read: true,
  },
];

export const mockStatements: Statement[] = [
  { id: 'stm-001', title: 'Account Statement', period: 'October 2026', size: '212 KB' },
  { id: 'stm-002', title: 'Account Statement', period: 'September 2026', size: '198 KB' },
  { id: 'stm-003', title: 'Account Statement', period: 'August 2026', size: '205 KB' },
];

export const mockPortfolio: PortfolioHolding[] = [
  {
    id: 'hol-001',
    stockId: 'stk-001',
    symbol: 'NBM',
    name: 'National Bank of Malawi',
    units: 500,
    averageCost: 6800,
    currentPrice: 7250,
    currency: 'MWK',
  },
  {
    id: 'hol-002',
    stockId: 'stk-003',
    symbol: 'SUNBIRD',
    name: 'Sunbird Tourism',
    units: 2000,
    averageCost: 1050,
    currentPrice: 1180,
    currency: 'MWK',
  },
  {
    id: 'hol-003',
    stockId: 'stk-002',
    symbol: 'ILLOVO',
    name: 'Illovo Sugar Malawi',
    units: 300,
    averageCost: 3600,
    currentPrice: 3450,
    currency: 'MWK',
  },
];

/**
 * Holdings are the single source of truth for what the account is worth, so
 * the Home summary and the Portfolio screen can never drift apart. Cash is
 * tracked separately as `availableBalance`.
 */
const portfolioMarketValue = mockPortfolio.reduce(
  (total, holding) => total + holding.units * holding.currentPrice,
  0,
);

export const mockPortfolioSummary: PortfolioSummary = {
  totalValue: portfolioMarketValue,
  performancePercent: 0.93,
  availableBalance: 850000,
  currency: 'MWK',
};

/**
 * Generates a calm, realistic series ending at `endDate`.
 *
 * Layering high-frequency noise on every sample reads as a sawtooth, so this
 * curve instead combines a few slow market waves. The waves taper to zero at
 * both ends, which means the series starts exactly at `base` and finishes at
 * `base + drift` — no artificial spike at the latest close.
 */
function seededPoints(
  base: number,
  drift: number,
  noise: number,
  count: number,
  endDate: string,
  changePercent = 0,
): PerformancePoint[] {
  const end = new Date(endDate).getTime();
  const day = 24 * 60 * 60 * 1000;
  const span = Math.max(1, count - 1);
  const values: number[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const progress = (span - i) / span;
    const window = Math.sin(Math.PI * progress);
    const wave =
      Math.sin(progress * Math.PI * 2.2) * 0.55 +
      Math.sin(progress * Math.PI * 5.1 + 0.8) * 0.25 +
      Math.sin(progress * Math.PI * 11 + 2.1) * 0.12;
    values.push(base + drift * progress + wave * window * noise);
  }

  // Ease the last few closes toward the previous close implied by
  // `changePercent`, so the final day moves by exactly that percentage
  // (matching the change pill) without a sudden step that would read as a
  // spike in the weekly/monthly charts.
  const lastValue = values[values.length - 1];
  const lastIndex = values.length - 1;
  const plateau = lastValue / (1 + changePercent / 100);
  const dayChange = lastValue - plateau;
  const blendDays = Math.min(8, lastIndex - 1);
  if (blendDays > 1) {
    const endIndex = lastIndex - 1;
    const startIndex = endIndex - blendDays;
    const start = values[startIndex];
    const prior = values[startIndex - 1] ?? start - drift / span;
    const slopeStart = start - prior;

    for (let step = 1; step <= blendDays; step++) {
      const t = step / blendDays;
      const t2 = t * t;
      const t3 = t2 * t;
      values[startIndex + step] =
        (2 * t3 - 3 * t2 + 1) * start +
        (t3 - 2 * t2 + t) * slopeStart * blendDays +
        (-2 * t3 + 3 * t2) * plateau +
        (t3 - t2) * dayChange * blendDays;
    }
  }

  return values.map((value, i) => ({
    date: new Date(end - (lastIndex - i) * day).toISOString(),
    value,
  }));
}

const YEAR_END = '2026-11-24T17:00:00Z';

/**
 * Adds half-hourly samples for the most recent trading day so the 1D interval
 * has an intraday shape instead of one straight segment between two closes.
 *
 * `previous.value` is the close before the latest one. `seededPoints` shapes
 * that final daily move to the change the UI shows elsewhere, so the 1D line
 * and the percentage above the chart agree. The curve meets both closes
 * exactly and settles toward the close, so the line stays calm instead of
 * snapping up and down.
 */
function withIntradayTail(points: PerformancePoint[], noise: number): PerformancePoint[] {
  if (points.length < 2) return points;

  const last = points[points.length - 1];
  const previous = points[points.length - 2];
  const end = new Date(last.date).getTime();
  const step = 30 * 60 * 1000;
  const samples = 48; // 24 hours of half-hourly ticks, ending at the last close
  const amplitude = Math.max(1, noise * 0.3);
  const tail: PerformancePoint[] = [];

  for (let i = samples - 1; i >= 0; i--) {
    const progress = (samples - 1 - i) / (samples - 1);
    const mid = previous.value + (last.value - previous.value) * progress;
    const window = Math.sin(Math.PI * progress);
    const wave =
      Math.sin(progress * Math.PI * 2) * 0.65 +
      Math.sin(progress * Math.PI * 4 + 0.9) * 0.25;
    tail.push({
      date: new Date(end - i * step).toISOString(),
      value: mid + wave * window * amplitude,
    });
  }

  return [...points.slice(0, -1), ...tail];
}

/** Daily closes plus an intraday tail, so the 1D view has real shape. */
function dailyHistory(
  base: number,
  drift: number,
  noise: number,
  count: number,
  changePercent = 0,
): PerformancePoint[] {
  const points = seededPoints(base, drift, noise, count, YEAR_END, changePercent);
  return withIntradayTail(points, noise);
}

export const mockPortfolioHistory: PerformancePoint[] = dailyHistory(
  6580000,
  440000,
  55000,
  365,
  0.93,
);

export const mockHoldingHistory: Record<string, PerformancePoint[]> = {
  'stk-001': dailyHistory(3400000, 225000, 22000, 180, 1.75),
  'stk-003': dailyHistory(2100000, 260000, 30000, 180, 3.06),
  'stk-002': dailyHistory(1080000, -45000, 26000, 180, -1.71),
};

export const mockDividends: DividendPayment[] = [
  {
    id: 'div-001',
    stockId: 'stk-001',
    amount: 45000,
    perShare: 90,
    date: '2026-11-20T09:00:00Z',
  },
  {
    id: 'div-002',
    stockId: 'stk-001',
    amount: 40000,
    perShare: 80,
    date: '2026-06-15T09:00:00Z',
  },
  {
    id: 'div-003',
    stockId: 'stk-003',
    amount: 60000,
    perShare: 30,
    date: '2026-09-01T09:00:00Z',
  },
  {
    id: 'div-004',
    stockId: 'stk-002',
    amount: 27000,
    perShare: 90,
    date: '2026-05-10T09:00:00Z',
  },
];

export const mockHoldingTransactions: HoldingTransaction[] = [
  {
    id: 'htx-001',
    stockId: 'stk-001',
    type: 'purchase',
    units: 500,
    price: 6800,
    date: '2025-12-01T10:00:00Z',
  },
  {
    id: 'htx-002',
    stockId: 'stk-003',
    type: 'purchase',
    units: 1500,
    price: 980,
    date: '2025-08-12T10:00:00Z',
  },
  {
    id: 'htx-003',
    stockId: 'stk-003',
    type: 'purchase',
    units: 500,
    price: 1250,
    date: '2026-03-22T10:00:00Z',
  },
  {
    id: 'htx-004',
    stockId: 'stk-002',
    type: 'purchase',
    units: 300,
    price: 3600,
    date: '2026-01-30T10:00:00Z',
  },
  {
    id: 'htx-005',
    stockId: 'stk-002',
    type: 'sale',
    units: 25,
    price: 3450,
    date: '2026-11-18T14:15:00Z',
  },
];

export const mockInstrumentInfo: Record<string, InstrumentInfo> = {
  'stk-001': {
    sector: 'Financials',
    description:
      'Commercial bank listed on the Malawi Stock Exchange, offering retail and corporate banking services.',
  },
  'stk-002': {
    sector: 'Consumer Goods',
    description:
      'Sugar producer and agribusiness, one of the largest manufacturers in Malawi.',
  },
  'stk-003': {
    sector: 'Tourism',
    description:
      'Hospitality group operating hotels and leisure properties across Malawi.',
  },
  'stk-004': {
    sector: 'Financials',
    description:
      'Regional commercial bank offering personal and business banking across Malawi.',
  },
  'stk-005': {
    sector: 'Property',
    description:
      'Property investment company developing and managing commercial real estate.',
  },
  'stk-006': {
    sector: 'Consumer Goods',
    description:
      'Diversified holding company with interests in consumer goods, energy, telecommunications and financial services.',
  },
  'stk-007': {
    sector: 'Financials',
    description:
      'Microfinance institution providing inclusive financial services to rural communities.',
  },
  'stk-008': {
    sector: 'Telecommunications',
    description:
      'Mobile network operator providing voice, data and mobile money services across Malawi.',
  },
};

export const mockWatchlist: string[] = ['stk-001', 'stk-004', 'stk-006'];

export const mockStockHistories: Record<string, PerformancePoint[]> = {
  'stk-001': dailyHistory(6500, 750, 140, 180, 1.75),
  'stk-002': dailyHistory(3800, -350, 120, 180, -1.71),
  'stk-003': dailyHistory(980, 200, 45, 180, 3.06),
  'stk-004': dailyHistory(11800, 1180, 260, 180, 0),
  'stk-005': dailyHistory(1550, 190, 40, 180, 1.16),
  'stk-006': dailyHistory(2320, 160, 55, 180, 1.85),
  'stk-007': dailyHistory(380, 55, 14, 180, 2.35),
  'stk-008': dailyHistory(74, 8, 2, 180, 1.86),
};
