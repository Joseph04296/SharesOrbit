import { storage } from './storage';

const RECENT_SEARCHES_KEY = 'sharesorbit.market.recent-searches.v1';
export const RECENT_SEARCH_LIMIT = 5;

async function read(): Promise<string[]> {
  const saved = await storage.get<unknown>(RECENT_SEARCHES_KEY, []);
  return Array.isArray(saved) ? saved.filter((term): term is string => typeof term === 'string') : [];
}

export const recentSearchStore = {
  async get(): Promise<string[]> {
    return (await read()).slice(0, RECENT_SEARCH_LIMIT);
  },

  async add(term: string): Promise<string[]> {
    const trimmed = term.trim();
    if (!trimmed) return read();

    const existing = await read();
    const deduped = [trimmed, ...existing.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())];
    const next = deduped.slice(0, RECENT_SEARCH_LIMIT);
    await storage.set(RECENT_SEARCHES_KEY, next);
    return next;
  },

  async clear(): Promise<void> {
    await storage.remove(RECENT_SEARCHES_KEY);
  },
};
