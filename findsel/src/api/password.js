// Пароль у MockAPI зберігається лише як SHA-256 хеш (демонстраційний захист)
export async function hashPassword(password) {
  const data = new TextEncoder().encode(`findsel:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
