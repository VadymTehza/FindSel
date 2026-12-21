const KEY = 'findsel:session';

// MockAPI не видає токенів, тому в браузері зберігаємо лише id користувача
export const getSession = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const setSession = (id) => {
  try {
    if (id) localStorage.setItem(KEY, String(id));
    else localStorage.removeItem(KEY);
  } catch {
    // сховище недоступне — ігноруємо
  }
};
