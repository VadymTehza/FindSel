import { useCallback, useEffect, useRef, useState } from 'react';

// Обгортка для складних дій із кількох запитів (вхід, замовлення, відгук):
// додає стани loading / error до будь-якої async-функції
export function useAction(fn) {
  const [state, setState] = useState({ loading: false, error: null });
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  });

  const run = useCallback(async (...args) => {
    setState({ loading: true, error: null });
    try {
      const result = await fnRef.current(...args);
      setState({ loading: false, error: null });
      return result;
    } catch (error) {
      setState({ loading: false, error });
      throw error;
    }
  }, []);

  return { run, ...state };
}
