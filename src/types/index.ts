export interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
}

export interface PortfolioHolding {
  id: string;
  stockId: string;
  symbol: string;
  name: string;
  units: number;
  averageCost: number;
  currentPrice: number;
  currency: string;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  units: number;
  price: number;
  currency: string;
  date: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  accountNumber: string;
  phone?: string;
}

export interface PortfolioSummary {
  totalValue: number;
  performancePercent: number;
  availableBalance: number;
  currency: string;
}

export interface MarketIndex {
  name: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface AllocationSlice {
  label: string;
  percent: number;
  color: string;
}

export type ActivityType = 'dividend' | 'purchase' | 'sale' | 'statement';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  date: string;
  amount: number | null;
  currency: string;
  status: 'completed' | 'pending';
}

export type OrderStatus = 'pending' | 'approved' | 'executed' | 'rejected' | 'cancelled';

export interface Order {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  units: number;
  price: number;
  currency: string;
  status: OrderStatus;
  date: string;
  companyName?: string;
  clientName?: string;
  clientEmail?: string;
  brokerNote?: string;
  updatedAt?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
}

export interface Statement {
  id: string;
  title: string;
  period: string;
  size: string;
}

export interface PerformancePoint {
  date: string;
  value: number;
}

export type PortfolioPeriod = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

export interface DividendPayment {
  id: string;
  stockId: string;
  amount: number;
  perShare: number;
  date: string;
}

export interface HoldingTransaction {
  id: string;
  stockId: string;
  type: 'purchase' | 'sale';
  units: number;
  price: number;
  date: string;
}

export interface InstrumentInfo {
  sector: string;
  description: string;
}
