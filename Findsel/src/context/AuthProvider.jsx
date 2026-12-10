import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSession, setSession } from '../api/session.js';
import { changePassword, getUser, loginUser, registerUser, saveUser } from '../api/users.js';
import { AuthContext } from './authContext.js';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getSession()));

  // відновлення сесії після оновлення сторінки
  useEffect(() => {
    const id = getSession();
    if (!id) return undefined;
    let cancelled = false;
    getUser(id)
      .then((u) => !cancelled && setUser(u))
      .catch(() => setSession(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const u = await loginUser(email, password);
    setSession(u.id);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (payload) => {
    const u = await registerUser(payload);
    setSession(u.id);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    setSession(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      const next = await saveUser(user, patch);
      setUser(next);
      return next;
    },
    [user]
  );

  const updatePassword = useCallback(
    async (current, next) => {
      setUser(await changePassword(user, current, next));
    },
    [user]
  );

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile, updatePassword }),
    [user, loading, login, register, logout, updateProfile, updatePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
