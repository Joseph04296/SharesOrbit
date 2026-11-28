import { useCallback, useEffect, useRef, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Runs an async fetcher on mount and exposes a stable `refresh` callback.
 * The latest fetcher is kept in a ref so inline arrow functions do not
 * re-trigger the request on every render.
 */
export function useAsyncData<T>(fetcher: () => Promise<T>) {
  const fetcherRef = useRef(fetcher);
  const isMountedRef = useRef(true);

  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const runFetch = useCallback(async () => {
    try {
      const data = await fetcherRef.current();
      if (isMountedRef.current) {
        setState({ data, loading: false, error: null });
      }
    } catch {
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: 'Something went wrong. Please try again.',
        }));
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    await runFetch();
  }, [runFetch]);

  useEffect(() => {
    void runFetch();
  }, [runFetch]);

  return { ...state, refresh };
}
