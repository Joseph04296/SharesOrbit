import { mockWatchlist } from './mockData';
import { storage } from './storage';

const WATCHLIST_KEY = 'investlink.watchlist.v1';

export const watchlistStore = {
  async get(): Promise<string[]> {
    const saved = await storage.get<unknown>(WATCHLIST_KEY, mockWatchlist);
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : mockWatchlist;
  },

  async set(stockIds: string[]): Promise<void> {
    await storage.set(WATCHLIST_KEY, stockIds);
  },
};
