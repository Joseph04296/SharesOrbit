import type { RealtimeChannel } from '@supabase/supabase-js';

import { Order, OrderStatus } from '@/types';
import { mockOrders, mockStocks } from './mockData';
import { isSupabaseConfigured, supabase } from './supabase';
import { storage } from './storage';

const CREATED_ORDERS_KEY = 'investlink.created-orders.v1';
const ORDER_COLUMNS =
  'id, user_id, client_name, client_email, symbol, company_name, type, units, price, currency, estimated_total, status, broker_note, created_at, updated_at';

export interface NewOrder {
  type: Order['type'];
  symbol: string;
  companyName?: string;
  units: number;
  price: number;
  currency?: string;
}

interface OrderRow {
  id: string;
  user_id: string;
  client_name: string | null;
  client_email: string | null;
  symbol: string;
  company_name: string | null;
  type: 'buy' | 'sell';
  units: number;
  price: number;
  currency: string;
  estimated_total: number;
  status: OrderStatus;
  broker_note: string | null;
  created_at: string;
  updated_at: string;
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === 'pending' ||
    value === 'approved' ||
    value === 'executed' ||
    value === 'rejected' ||
    value === 'cancelled'
  );
}

function isOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false;
  const order = value as Partial<Order>;
  return (
    typeof order.id === 'string' &&
    (order.type === 'buy' || order.type === 'sell') &&
    typeof order.symbol === 'string' &&
    typeof order.units === 'number' &&
    typeof order.price === 'number' &&
    typeof order.currency === 'string' &&
    isOrderStatus(order.status) &&
    typeof order.date === 'string'
  );
}

function mapOrder(row: OrderRow): Order {
  return {
    id: row.id,
    type: row.type,
    symbol: row.symbol,
    units: Number(row.units),
    price: Number(row.price),
    currency: row.currency,
    status: row.status,
    date: row.created_at,
    updatedAt: row.updated_at,
    companyName: row.company_name ?? undefined,
    clientName: row.client_name ?? undefined,
    clientEmail: row.client_email ?? undefined,
    brokerNote: row.broker_note ?? undefined,
  };
}

function companyNameFor(symbol: string, provided?: string): string {
  return (
    provided?.trim() ||
    mockStocks.find((stock) => stock.symbol === symbol)?.name ||
    symbol
  );
}

async function readCreatedOrders(): Promise<Order[]> {
  const orders = await storage.get<unknown[]>(CREATED_ORDERS_KEY, []);
  return Array.isArray(orders) ? orders.filter(isOrder) : [];
}

async function currentUserId(): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error('Sign in to view or submit instructions.');
  return user.id;
}

export const orderStore = {
  async getOrders(): Promise<Order[]> {
    if (isSupabaseConfigured) {
      const userId = await currentUserId();
      const { data, error } = await supabase!
        .from('orders')
        .select(ORDER_COLUMNS)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return ((data ?? []) as OrderRow[]).map(mapOrder);
    }

    const created = await readCreatedOrders();
    return [...created, ...mockOrders];
  },

  async placeOrder(input: NewOrder): Promise<Order> {
    const estimatedTotal = input.units * input.price;
    const companyName = companyNameFor(input.symbol, input.companyName);

    if (isSupabaseConfigured) {
      const userId = await currentUserId();
      const { data: userData } = await supabase!.auth.getUser();
      const profileResult = await supabase!
        .from('profiles')
        .select('full_name, email')
        .eq('id', userId)
        .maybeSingle();
      const profile = profileResult.data as { full_name: string | null; email: string | null } | null;

      const { data, error } = await supabase!
        .from('orders')
        .insert({
          user_id: userId,
          client_name: profile?.full_name ?? null,
          client_email: profile?.email ?? userData.user?.email ?? null,
          symbol: input.symbol,
          company_name: companyName,
          type: input.type,
          units: input.units,
          price: input.price,
          currency: input.currency ?? 'MWK',
          estimated_total: estimatedTotal,
          status: 'pending',
        })
        .select(ORDER_COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      return mapOrder(data as OrderRow);
    }

    const order: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: input.type,
      symbol: input.symbol,
      companyName,
      units: input.units,
      price: input.price,
      currency: input.currency ?? 'MWK',
      status: 'pending',
      date: new Date().toISOString(),
    };

    const created = await readCreatedOrders();
    await storage.set(CREATED_ORDERS_KEY, [order, ...created]);
    return order;
  },

  async getAllOrders(): Promise<Order[]> {
    if (!isSupabaseConfigured) {
      const created = await readCreatedOrders();
      return [...created, ...mockOrders];
    }

    const { data, error } = await supabase!
      .from('orders')
      .select(ORDER_COLUMNS)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return ((data ?? []) as OrderRow[]).map(mapOrder);
  },

  async updateOrderStatus(id: string, status: OrderStatus, note?: string): Promise<Order> {
    if (!isSupabaseConfigured) throw new Error('Broker updates require Supabase.');
    const patch: Record<string, unknown> = { status };
    if (note?.trim()) patch.broker_note = note.trim();

    const { data, error } = await supabase!
      .from('orders')
      .update(patch)
      .eq('id', id)
      .select(ORDER_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return mapOrder(data as OrderRow);
  },

  async saveBrokerNote(id: string, note: string): Promise<Order> {
    if (!isSupabaseConfigured) throw new Error('Broker notes require Supabase.');
    const { data, error } = await supabase!
      .from('orders')
      .update({ broker_note: note })
      .eq('id', id)
      .select(ORDER_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return mapOrder(data as OrderRow);
  },
};

/** Only meaningful when Supabase is configured. Returns an unsubscribe function. */
export function subscribeToOrders(onChange: () => void): () => void {
  if (!supabase) return () => {};

  let channel: RealtimeChannel | null = null;
  let cancelled = false;

  void (async () => {
    const {
      data: { user },
    } = await supabase!.auth.getUser();
    if (cancelled || !user) return;

    channel = supabase!
      .channel(`sharesorbit-orders-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        onChange,
      )
      .subscribe();
  })();

  return () => {
    cancelled = true;
    if (channel) void supabase!.removeChannel(channel);
  };
}
