import { ApiError, request } from './client.js';

const CATEGORIES = ['electronics', 'transport', 'clothes', 'realty', 'home', 'accessories'];

export async function getProduct(id) {
  const item = await request(`/items/${id}`);
  if (item.type !== 'product') throw new ApiError('Товар не знайдено', 404);
  return item;
}

export function createProduct(user, form) {
  const price = Number(form.price);
  if (form.title.trim().length < 3) throw new ApiError('Назва має містити щонайменше 3 символи', 400);
  if (!(price > 0)) throw new ApiError('Вкажіть ціну більше нуля', 400);
  if (!CATEGORIES.includes(form.category)) throw new ApiError('Оберіть категорію', 400);
  if (!form.city.trim()) throw new ApiError('Вкажіть місто', 400);
  return request('/items', {
    method: 'POST',
    body: {
      type: 'product',
      ownerId: String(user.id),
      status: 'moderation',
      title: form.title.trim(),
      price,
      category: form.category,
      sub: form.sub || '',
      condition: form.condition === 'Нове' ? 'Нове' : 'Вживане',
      city: form.city.trim(),
      posted: 'щойно',
      rating: 5,
      reviews: 0,
      views: 0,
      favorites: 0,
      promo: {},
      seller: { name: user.name, rating: 5, phone: user.phone || '' },
      description: form.description.trim(),
      image: form.image.trim() || `https://picsum.photos/seed/findsel${Date.now()}/700/500`,
      reviewList: [],
      createdAt: Date.now(),
    },
  });
}

// Редагування, статус, реклама: читаємо запис і зберігаємо його повністю (PUT)
export async function updateProduct(id, patch) {
  const current = await getProduct(id);
  const next = { ...current, ...patch };
  if (patch.title !== undefined && patch.title.trim().length < 3) {
    throw new ApiError('Назва має містити щонайменше 3 символи', 400);
  }
  if (patch.price !== undefined && !(Number(patch.price) > 0)) {
    throw new ApiError('Вкажіть ціну більше нуля', 400);
  }
  if (patch.city !== undefined && !patch.city.trim()) throw new ApiError('Вкажіть місто', 400);
  if (patch.price !== undefined) next.price = Number(patch.price);
  if (patch.promo?.days) {
    const until = new Date(Date.now() + patch.promo.days * 86400000).toISOString();
    next.promo = { label: patch.promo.label, until };
  }
  return request(`/items/${id}`, { method: 'PUT', body: next });
}

export async function addReview(productId, user, { stars, text }) {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new ApiError('Оберіть оцінку від 1 до 5', 400);
  }
  if (text.trim().length < 5) throw new ApiError('Напишіть кілька слів про товар', 400);
  const product = await getProduct(productId);
  const review = {
    id: Date.now(),
    userId: String(user.id),
    author: user.name,
    stars,
    text: text.trim(),
    date: new Date().toLocaleDateString('uk-UA'),
  };
  const rating = Math.round(((product.rating * product.reviews + stars) / (product.reviews + 1)) * 10) / 10;
  return request(`/items/${productId}`, {
    method: 'PUT',
    body: { ...product, reviewList: [review, ...(product.reviewList ?? [])], rating, reviews: product.reviews + 1 },
  });
}
