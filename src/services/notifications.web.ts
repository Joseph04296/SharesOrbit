import type { AppNotification, Order } from '@/types';
import { mockNotifications } from './mockData';
import { storage } from './storage';

const READ_KEY = 'sharesorbit.notifications.read.v1';

async function readIds(): Promise<string[]> {
  const saved = await storage.get<unknown>(READ_KEY, []);
  return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : [];
}

export const notificationStore = {
  async get(): Promise<AppNotification[]> {
    const ids = new Set(await readIds());
    return mockNotifications.map((notification) => ({
      ...notification,
      read: notification.read || ids.has(notification.id),
    }));
  },

  async unreadCount(): Promise<number> {
    const ids = new Set(await readIds());
    return mockNotifications.filter((notification) => !notification.read && !ids.has(notification.id))
      .length;
  },

  async markRead(id: string): Promise<void> {
    const ids = new Set(await readIds());
    ids.add(id);
    await storage.set(READ_KEY, Array.from(ids));
  },

  async markAllRead(): Promise<void> {
    await storage.set(
      READ_KEY,
      mockNotifications.map((notification) => notification.id),
    );
  },
};

export async function configureOrderNotifications(): Promise<boolean> {
  return false;
}

export async function notifyOrderStatusChange(_order: Order): Promise<void> {
  // Local notifications are not used on web.
}
