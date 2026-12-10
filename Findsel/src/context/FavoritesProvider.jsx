import { useCallback, useEffect, useMemo, useState } from 'react';
import { FavoritesContext } from './favoritesContext.js';
import { useAuth } from './useAuth.js';

// Обране зберігається в записі користувача (поле favorites у MockAPI)
export default function FavoritesProvider({ children }) {
  const { user, updateProfile } = useAuth();
  const [ids, setIds] = useState([]);
  const stored = user?.favorites;

  useEffect(() => {
    setIds((stored ?? []).map(String));
  }, [stored]);

  const toggle = useCallback(
    async (id) => {
      const key = String(id);
      const next = ids.includes(key) ? ids.filter((x) => x !== key) : [...ids, key];
      setIds(next);
      try {
        await updateProfile({ favorites: next });
      } catch {
        setIds(ids); // не вдалося зберегти — повертаємо попередній стан
      }
    },
    [ids, updateProfile]
  );

  const value = useMemo(
    () => ({ favorites: ids, toggle, isFavorite: (id) => ids.includes(String(id)) }),
    [ids, toggle]
  );
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
