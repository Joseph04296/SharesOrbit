import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import type { AppNotification, Order } from '@/types';
import { mockNotifications } from './mockData';
import { storage } from './storage';

const READ_KEY = 'sharesorbit.notifications.read.v1';
const CHANNEL_ID = 'order-updates';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let permissionReady: Promise<boolean> | null = null;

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

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Order updates',
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function configureOrderNotifications(): Promise<boolean> {
  if (permissionReady) return permissionReady;

  permissionReady = (async () => {
    await ensureAndroidChannel();
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) return true;
    if (!existing.canAskAgain) return false;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  })().catch(() => {
    permissionReady = null;
    return false;
  });

  return permissionReady;
}

function statusLabel(status: Order['status']): string {
  switch (status) {
    case 'approved':
      return 'approved';
    case 'executed':
      return 'executed';
    case 'rejected':
      return 'rejected';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'updated';
  }
}

export async function notifyOrderStatusChange(order: Order): Promise<void> {
  const allowed = await configureOrderNotifications();
  if (!allowed) return;

  const symbol = order.symbol || 'Order';
  const side = order.type === 'sell' ? 'sell' : 'buy';
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Instruction updated',
      body: `${symbol} ${side} instruction is now ${statusLabel(order.status)}.`,
      data: { url: '/portfolio?tab=orders' },
    },
    trigger: null,
  });
}
