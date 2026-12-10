import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { request, requestList } from '../api/client.js';

// Отримання даних із MockAPI (GET): { data, loading, error, refetch }.
//  interval — тихе автооновлення (мс)
//  list     — відповідь 404 вважати порожнім списком (так MockAPI відповідає на порожній фільтр)
//  select   — додаткова обробка відповіді на клієнті (точний фільтр, сортування)
export function useFetch(path, { interval, select, list = false } = {}) {
  const [state, setState] = useState({ raw: null, loading: Boolean(path), error: null });
  const [tick, setTick] = useState(0);
  const silent = useRef(false);

  useEffect(() => {
    if (!path) {
      setState({ raw: null, loading: false, error: null });
      return undefined;
    }
    const quiet = silent.current;
    silent.current = false;
    const controller = new AbortController();
    if (!quiet) setState((s) => ({ ...s, loading: true, error: null }));
    const load = list ? requestList : request;
    load(path, { signal: controller.signal })
      .then((raw) => setState({ raw, loading: false, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError' || quiet) return;
        setState({ raw: null, loading: false, error });
      });
    return () => controller.abort();
  }, [path, tick, list]);

  useEffect(() => {
    if (!interval || !path) return undefined;
    const id = setInterval(() => {
      silent.current = true;
      setTick((t) => t + 1);
    }, interval);
    return () => clearInterval(id);
  }, [interval, path]);

  const refetch = useCallback(() => setTick((t) => t + 1), []);
  const { raw } = state;
  const data = useMemo(() => (raw !== null && select ? select(raw) : raw), [raw, select]);
  return { data, loading: state.loading, error: state.error, refetch };
}
