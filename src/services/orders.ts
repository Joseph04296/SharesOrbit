import { Order } from '@/types';
import { mockOrders } from './mockData';
import { storage } from './storage';

const CREATED_ORDERS_KEY = 'investlink.created-orders.v1';

export interface NewOrder {
  type: Order['type'];
  symbol: string;
  units: number;
  price: number;
  currency?: string;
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
    (order.status === 'pending' || order.status === 'executed' || order.status === 'cancelled') &&
    typeof order.date === 'string'
  );
}

async function readCreatedOrders(): Promise<Order[]> {
  const orders = await storage.get<unknown[]>(CREATED_ORDERS_KEY, []);
  return Array.isArray(orders) ? orders.filter(isOrder) : [];
}

export const orderStore = {
  async getOrders(): Promise<Order[]> {
    const created = await readCreatedOrders();
    return [...created, ...mockOrders];
  },

  async placeOrder(input: NewOrder): Promise<Order> {
    const order: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: input.type,
      symbol: input.symbol,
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
};
