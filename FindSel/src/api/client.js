const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

// У MockAPI лише два ресурси: users та items.
// items зберігає товари, замовлення, чати й звернення: тип запису — поле type,
// а решта даних лежить в об'єкті data. Тут записи загортаються й розгортаються,
// тому решта коду працює зі звичайними плоскими об'єктами.
const isItems = (path) => path.startsWith('/items');
const unwrap = (r) =>
  r && typeof r === 'object' && r.data && typeof r.data === 'object'
    ? { ...r.data, id: r.id, type: r.type }
    : r;
const wrap = (body) => {
  // eslint-disable-next-line no-unused-vars
  const { id, type, ...data } = body;
  return { type, data };
};
const typeFilter = (path) => {
  const m = /[?&]type=([^&]+)/.exec(path);
  return m ? decodeURIComponent(m[1]) : null;
};
// MockAPI фільтрує за входженням, тому тип звіряємо точно
function normalizeItems(path, data) {
  if (!Array.isArray(data)) return unwrap(data);
  const type = typeFilter(path);
  return data.map(unwrap).filter((r) => !type || r.type === type);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Єдина точка, через яку йдуть усі запити до MockAPI (fetch)
export async function request(path, { method = 'GET', body, signal } = {}) {
  if (!BASE) {
    throw new ApiError('Не вказано адресу API. Створіть файл .env із VITE_API_URL (див. README).', 0);
  }
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(isItems(path) ? wrap(body) : body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Немає зв’язку з MockAPI. Перевірте інтернет та адресу в .env', 0);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message = typeof data === 'string' && data ? data : data?.message;
    throw new ApiError(message ?? 'Помилка сервера', res.status);
  }
  return isItems(path) ? normalizeItems(path, data) : data;
}

// Списки: MockAPI може відповісти 404, коли за фільтром нічого не знайдено — це порожній список
export async function requestList(path, options) {
  try {
    return await request(path, options);
  } catch (err) {
    if (err.status === 404) return [];
    throw err;
  }
}
