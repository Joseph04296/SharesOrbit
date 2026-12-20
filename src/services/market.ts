import type { Stock } from '@/types';
import { mockStocks } from './mockData';
import { isSupabaseConfigured, supabase } from './supabase';

interface StockRow {
  id: string;
  symbol: string;
  name: string;
  price: number | string;
  change: number | string;
  change_percent: number | string;
  currency: string | null;
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function mapStock(row: StockRow): Stock | null {
  const id = typeof row.id === 'string' ? row.id.trim() : '';
  const symbol = typeof row.symbol === 'string' ? row.symbol.trim() : '';
  const name = typeof row.name === 'string' ? row.name.trim() : '';
  const price = toNumber(row.price, NaN);
  const currency = typeof row.currency === 'string' && row.currency.trim() ? row.currency.trim() : 'MWK';

  if (!id || !symbol || !name || !Number.isFinite(price) || price <= 0) {
    return null;
  }

  return {
    id,
    symbol,
    name,
    price,
    change: toNumber(row.change, 0),
    changePercent: toNumber(row.change_percent, 0),
    currency,
  };
}

export async function getStocks(): Promise<Stock[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockStocks;
  }

  try {
    const { data, error } = await supabase
      .from('stocks')
      .select('id, symbol, name, price, change, change_percent, currency')
      .order('symbol', { ascending: true });

    if (error || !Array.isArray(data) || data.length === 0) {
      return mockStocks;
    }

    const mapped = (data as StockRow[])
      .map(mapStock)
      .filter((stock): stock is Stock => stock !== null);

    return mapped.length > 0 ? mapped : mockStocks;
  } catch {
    return mockStocks;
  }
}
