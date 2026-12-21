import { ApiError, request, requestList } from './client.js';
import { hashPassword } from './password.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d[\d\s()-]{8,}$/;

export const getUser = (id) => request(`/users/${id}`);

// MockAPI фільтрує за входженням, тому результат додатково звіряємо точно
export async function findUserByEmail(email) {
  const mail = email.trim().toLowerCase();
  const list = await requestList(`/users?email=${encodeURIComponent(mail)}`);
  return list.find((u) => String(u.email).toLowerCase() === mail) ?? null;
}

export async function loginUser(email, password) {
  const user = await findUserByEmail(email);
  if (!user || user.passwordHash !== (await hashPassword(password))) {
    throw new ApiError('Невірний email або пароль', 401);
  }
  return user;
}

export async function registerUser({ name, email, password, role }) {
  if (name.trim().length < 2) throw new ApiError('Ім’я має містити щонайменше 2 символи', 400);
  if (!EMAIL_RE.test(email.trim())) throw new ApiError('Введіть коректний email', 400);
  if (password.length < 8) throw new ApiError('Пароль має містити щонайменше 8 символів', 400);
  if (!['buyer', 'seller'].includes(role)) throw new ApiError('Невідома роль', 400);
  if (await findUserByEmail(email)) {
    throw new ApiError('Користувач із таким email уже існує', 409);
  }
  return request('/users', {
    method: 'POST',
    body: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: '',
      role,
      twoFA: false,
      favorites: [],
      passwordHash: await hashPassword(password),
    },
  });
}

// PUT повного запису користувача з перевіркою змінених полів
export async function saveUser(user, patch) {
  if (patch.name !== undefined && patch.name.trim().length < 2) {
    throw new ApiError('Ім’я має містити щонайменше 2 символи', 400);
  }
  if (patch.phone !== undefined && !PHONE_RE.test(patch.phone.trim())) {
    throw new ApiError('Введіть коректний номер, наприклад +380 50 123 45 67', 400);
  }
  if (patch.email !== undefined) {
    if (!EMAIL_RE.test(patch.email.trim())) throw new ApiError('Введіть коректну email-адресу', 400);
    const other = await findUserByEmail(patch.email);
    if (other && String(other.id) !== String(user.id)) {
      throw new ApiError('Цей email уже використовується', 409);
    }
  }
  return request(`/users/${user.id}`, { method: 'PUT', body: { ...user, ...patch } });
}

export async function changePassword(user, current, next) {
  if (user.passwordHash !== (await hashPassword(current))) {
    throw new ApiError('Поточний пароль введено невірно', 400);
  }
  if (next.length < 8) throw new ApiError('Новий пароль має містити щонайменше 8 символів', 400);
  return request(`/users/${user.id}`, {
    method: 'PUT',
    body: { ...user, passwordHash: await hashPassword(next) },
  });
}
