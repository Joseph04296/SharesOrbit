import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { auth } from '@/services';
import { User } from '@/types';

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const current = await auth.getCurrentUser();
      setUser(current);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return { user, loading, refresh: load };
}
