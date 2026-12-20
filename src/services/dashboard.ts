import type { Activity, MarketIndex, PortfolioHolding, PortfolioSummary, Stock } from '@/types';

import {
  mockActivities,
  mockMarketIndex,
  mockPortfolio,
  mockPortfolioSummary,
} from './mockData';
import { getStocks } from './market';

/** Short delay keeps the demo loading states visible without a backend. */
function respond<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), 250));
}

export const dashboardService = {
  getPortfolioSummary(): Promise<PortfolioSummary> {
    return respond(mockPortfolioSummary);
  },
  getMarketIndex(): Promise<MarketIndex> {
    return respond(mockMarketIndex);
  },
  getWatchlist(): Promise<Stock[]> {
    return getStocks();
  },
  getActivities(): Promise<Activity[]> {
    return respond(mockActivities);
  },
  getHoldings(): Promise<PortfolioHolding[]> {
    return respond(mockPortfolio);
  },
};
