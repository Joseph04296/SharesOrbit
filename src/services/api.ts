import { Order, OrderStatus, Stock, PortfolioHolding, Statement, Transaction } from '@/types';
import { mockPortfolio, mockStatements, mockTransactions } from './mockData';
import { getStocks } from './market';
import { NewOrder, orderStore } from './orders';

const LATENCY_MS = 400;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export const api = {
  async getStocks(): Promise<Stock[]> {
    await delay(LATENCY_MS);
    return getStocks();
  },

  async getPortfolio(): Promise<PortfolioHolding[]> {
    await delay(LATENCY_MS);
    return mockPortfolio;
  },

  async getTransactions(): Promise<Transaction[]> {
    await delay(LATENCY_MS);
    return mockTransactions;
  },

  async getStatements(): Promise<Statement[]> {
    await delay(LATENCY_MS);
    return mockStatements;
  },

  async getOrders(): Promise<Order[]> {
    await delay(LATENCY_MS);
    return orderStore.getOrders();
  },

  async placeOrder(input: NewOrder): Promise<Order> {
    await delay(LATENCY_MS);
    return orderStore.placeOrder(input);
  },

  async getAllOrders(): Promise<Order[]> {
    return orderStore.getAllOrders();
  },

  async updateOrderStatus(id: string, status: OrderStatus, note?: string): Promise<Order> {
    return orderStore.updateOrderStatus(id, status, note);
  },

  async saveBrokerNote(id: string, note: string): Promise<Order> {
    return orderStore.saveBrokerNote(id, note);
  },
};
