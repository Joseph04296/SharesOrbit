import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Small JSON wrapper around AsyncStorage. AsyncStorage works on web, Android,
 * and iOS, so the same demo persistence layer can be used everywhere.
 */
export const storage = {
  async get<T>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Persistence is best-effort in this demo; the UI keeps working without it.
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Ignore storage failures in the demo layer.
    }
  },
};
