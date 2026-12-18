import { api } from './api';
import { auth } from './auth';
import { dashboardService } from './dashboard';
import { notificationStore } from './notifications';
import { orderStore, subscribeToOrders } from './orders';
import { recentSearchStore } from './recentSearches';
import { watchlistStore } from './watchlist';
import type { AuthResult } from './auth';
import type { NewOrder } from './orders';
import {
  isValidEmail,
  isValidMalawiPhone,
  isStrongPassword,
} from './validation';
import {
  mockUser,
  mockStocks,
  mockPortfolio,
  mockPortfolioSummary,
  mockMarketIndex,
  mockAllocation,
  mockActivities,
  mockOrders,
  mockTransactions,
  mockNotifications,
  mockStatements,
  mockPortfolioHistory,
  mockHoldingHistory,
  mockDividends,
  mockHoldingTransactions,
  mockInstrumentInfo,
  mockWatchlist,
  mockStockHistories,
} from './mockData';

export { api, auth, dashboardService, notificationStore, orderStore, subscribeToOrders, recentSearchStore, watchlistStore, isValidEmail, isValidMalawiPhone, isStrongPassword };
export type { AuthResult, NewOrder };
export {
  mockUser,
  mockStocks,
  mockPortfolio,
  mockPortfolioSummary,
  mockMarketIndex,
  mockAllocation,
  mockActivities,
  mockOrders,
  mockTransactions,
  mockNotifications,
  mockStatements,
  mockPortfolioHistory,
  mockHoldingHistory,
  mockDividends,
  mockHoldingTransactions,
  mockInstrumentInfo,
  mockWatchlist,
  mockStockHistories,
};
