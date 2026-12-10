import { ApiError, request, requestList } from './client.js';
import { getProduct } from './products.js';

const AUTO_REPLIES = [
  'Доброго дня! Товар ще в наявності.',
  'Вітаю! Так, можемо домовитись про зустріч або відправити FindGo-доставкою.',
  'Дякую за інтерес! Торг можливий, пишіть свою пропозицію.',
];
const now = () => new Date().toISOString();

export const getChat = (id) => request(`/items/${id}`);

// Чат покупця з продавцем про товар (якщо вже є — повертаємо його)
export async function startChat(user, productId) {
  const product = await getProduct(productId);
  if (String(product.ownerId) === String(user.id)) {
    throw new ApiError('Це ваше власне оголошення', 400);
  }
  const chats = await requestList('/items?type=chat');
  const existing = chats.find(
    (c) => String(c.productId) === String(product.id) && String(c.buyerId) === String(user.id)
  );
  if (existing) return existing;

  const owner = String(product.ownerId) === '0' ? null : await request(`/users/${product.ownerId}`).catch(() => null);
  return request('/items', {
    method: 'POST',
    body: {
      type: 'chat',
      productId: String(product.id),
      productTitle: product.title,
      productImage: product.image,
      productPrice: product.price,
      buyerId: String(user.id),
      buyerName: user.name,
      sellerId: String(product.ownerId),
      sellerName: owner?.name ?? product.seller.name,
      topic: '',
      email: '',
      messages: [],
      reads: {},
      createdAt: now(),
    },
  });
}

async function autoReply(chatId) {
  const chat = await getChat(chatId);
  const text = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
  const reply = { id: Date.now(), fromUserId: '0', text, createdAt: now() };
  await request(`/items/${chatId}`, {
    method: 'PUT',
    body: { ...chat, messages: [...(chat.messages ?? []), reply] },
  });
}

export async function sendMessage(chatId, user, text) {
  const value = text.trim();
  if (!value) throw new ApiError('Повідомлення порожнє', 400);
  if (value.length > 1000) throw new ApiError('Повідомлення задовге', 400);
  const chat = await getChat(chatId);
  const message = { id: Date.now(), fromUserId: String(user.id), text: value, createdAt: now() };
  const updated = await request(`/items/${chatId}`, {
    method: 'PUT',
    body: {
      ...chat,
      messages: [...(chat.messages ?? []), message],
      reads: { ...(chat.reads ?? {}), [user.id]: message.id },
    },
  });
  // сторонній продавець (без акаунта) відповідає автоматично
  if (String(chat.sellerId) === '0' && String(chat.buyerId) === String(user.id)) {
    setTimeout(() => autoReply(chatId).catch(() => {}), 3000);
  }
  return updated;
}

export async function markRead(chatId, user) {
  const chat = await getChat(chatId);
  const messages = chat.messages ?? [];
  if (messages.length === 0) return chat;
  const lastId = messages[messages.length - 1].id;
  if ((chat.reads ?? {})[user.id] === lastId) return chat;
  return request(`/items/${chatId}`, {
    method: 'PUT',
    body: { ...chat, reads: { ...(chat.reads ?? {}), [user.id]: lastId } },
  });
}

// «Задати питання продавцю» = чат + перше повідомлення
export async function askSeller(user, productId, text) {
  const chat = await startChat(user, productId);
  await sendMessage(chat.id, user, text);
  return chat;
}
