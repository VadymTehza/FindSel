// Зображення-заглушка (1x1 px), щоб тести не ходили в мережу
export const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// SHA-256 від `findsel:<пароль>` (так пароль зберігається в MockAPI)
export const SELLER_HASH = '03738730153135d75f27f59ceb96fa90c4c7698aec63cd1a83d50897e25e928c';
export const BUYER_HASH = '1ea84a4ed660d813cfd3ad78b89f96900e6d7d08226121e0014bfeefa5335562';

export const seller = {
  id: '1',
  name: 'Андрій',
  email: 'seller@findsel.test',
  phone: '+380 50 123 45 67',
  role: 'seller',
  twoFA: true,
  favorites: [],
  passwordHash: SELLER_HASH,
};

export const buyer = {
  id: '2',
  name: 'Олена',
  email: 'buyer@findsel.test',
  phone: '+380 67 222 33 44',
  role: 'buyer',
  twoFA: false,
  favorites: ['10'],
  passwordHash: BUYER_HASH,
};

const rec = (id, type, data) => ({ id: String(id), type, data });

// Записи у тому вигляді, в якому їх повертає MockAPI: { id, type, data }
export const productRec = (id, over = {}) =>
  rec(id, 'product', {
    ownerId: '1',
    status: 'active',
    title: `Товар ${id}`,
    price: 300,
    category: 'electronics',
    sub: 'Ноутбуки',
    condition: 'Вживане',
    city: 'Київ',
    posted: 'нещодавно',
    rating: 4.5,
    reviews: 2,
    views: 5,
    favorites: 1,
    promo: {},
    seller: { name: 'Андрій', rating: 4.5, phone: '+380 50 123 45 67' },
    description: 'Опис тестового товару',
    image: PIXEL,
    reviewList: [
      { id: 1, userId: '0', author: 'Ірина М.', stars: 5, text: 'Все як в описі', date: '12.10.2026' },
      { id: 2, userId: '0', author: 'Олег П.', stars: 4, text: 'Гарний товар', date: '03.10.2026' },
    ],
    createdAt: 9999999999999,
    ...over,
  });

export const orderRec = (id, over = {}) =>
  rec(id, 'order', {
    userId: '2',
    items: [{ productId: '10', title: 'Ноутбук Asus', price: 300, image: PIXEL, qty: 2 }],
    subtotal: 600,
    delivery: 95,
    commission: 50,
    discount: 0,
    total: 745,
    status: 'В дорозі',
    ttn: '20123456789',
    payment: 'cash',
    address: { city: 'Київ', branch: '12' },
    comment: '',
    createdAt: '2026-11-20T10:00:00.000Z',
    ...over,
  });

export const chatRec = (id, over = {}) =>
  rec(id, 'chat', {
    productId: '10',
    productTitle: 'Ноутбук Asus',
    productImage: PIXEL,
    productPrice: 300,
    buyerId: '2',
    buyerName: 'Олена',
    sellerId: '1',
    sellerName: 'Андрій',
    topic: '',
    email: '',
    messages: [
      { id: 1, fromUserId: '1', text: 'Доброго дня!', createdAt: '2026-11-20T10:00:00.000Z' },
      { id: 2, fromUserId: '2', text: 'Привіт, ноутбук ще є?', createdAt: '2026-11-20T10:05:00.000Z' },
    ],
    reads: {},
    createdAt: '2026-11-20T09:55:00.000Z',
    ...over,
  });

// Кошик у форматі localStorage
export const cartWith = (items, promo = false) => ({ items, promo });
export const cartItem = (over = {}) => ({
  id: '10',
  title: 'Ноутбук Asus',
  price: 300,
  image: PIXEL,
  qty: 2,
  ...over,
});
