/* eslint-env node */
// Наповнює MockAPI демо-даними: node scripts/seed-mockapi.js [--force]
import crypto from 'node:crypto';
import fs from 'node:fs';

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=80`;

const IMG = {
  laptop: photo('photo-1517336714731-489689fd1ca8'),
  bike: photo('photo-1485965120184-e220f721d03e'),
  phone: photo('photo-1592750475338-74b7b21085ab'),
  watch: photo('photo-1524592094714-0f0654e20314'),
  headphones: photo('photo-1505740420928-5e560c06d30e'),
  shoes: photo('photo-1542291026-7eec264c27ff'),
  jacket: photo('photo-1551028719-00167b16eac5'),
  sofa: photo('photo-1555041469-a586c61ea9bc'),
  car: photo('photo-1503376780353-7e6692767b70'),
  house: photo('photo-1560448204-e02f11c3d0e2'),
};

// owner: 'seller' — демо-продавець, 'external' — сторонній продавець без акаунта
// p(id, owner, status, title, price, category, sub, condition, city, rating, reviews, sellerName, phone, description, image, views, favorites)
const p = (id, owner, status, title, price, category, sub, condition, city, rating, reviews, seller, phone, description, image, views = 0, favorites = 0) => ({
  owner: owner === 1 ? 'seller' : 'external',
  status, title, price, category, sub, condition, city,
  posted: 'нещодавно', rating, reviews, views, favorites, promo: {},
  seller: { name: seller, rating, phone }, description, image,
  // оголошення «на модерації» в демо не активується автоматично
  createdAt: status === 'moderation' ? 9999999999999 : Date.now(),
});

const products = [
  p(1, 1, 'active', 'Ноутбук в хорошому стані', 24500, 'electronics', 'Ноутбуки', 'Вживане', 'Київ', 4.8, 36, 'Андрій', '+380 50 123 45 67', 'Ноутбук у хорошому стані, працює без нарікань. Повна комплектація, є зарядний пристрій.', IMG.laptop, 90, 8),
  p(2, 0, 'active', 'Велосипед', 12000, 'transport', 'Велосипеди', 'Вживане', 'Львів', 4.7, 12, 'Олена', '+380 67 222 33 44', 'Міський велосипед, їздили один сезон. Рама без тріщин, гальма працюють чітко.', IMG.bike),
  p(3, 0, 'active', 'Iphone 15 pro 6/256gb grey', 25400, 'electronics', 'Смартфони', 'Вживане', 'Київ', 4.9, 54, 'TechStore Київ', '+380 44 500 60 70', 'Телефон у ідеальному стані, з гарантією 12 місяців. У комплекті кабель і чохол.', IMG.phone),
  p(4, 0, 'active', 'Годинник CASIO', 3500, 'accessories', 'Годинники', 'Нове', 'Одеса', 4.6, 21, 'Лайк шоп', '+380 63 111 22 33', 'Кварцовий годинник CASIO, водостійкий. Нові, в оригінальній упаковці.', IMG.watch),
  p(5, 0, 'active', 'Навушники Sony з шумопоглинанням', 2800, 'electronics', 'Аксесуари', 'Вживане', 'Харків', 4.7, 18, 'Максим', '+380 93 444 55 66', 'Бездротові навушники з активним шумопоглинанням. Акумулятор тримає понад 20 годин.', IMG.headphones),
  p(6, 0, 'active', 'Кросівки Nike, 42 розмір', 2200, 'clothes', 'Взуття', 'Нове', 'Дніпро', 4.5, 9, 'Софія', '+380 98 777 88 99', 'Нові кросівки, не підійшов розмір. Є коробка та чек.', IMG.shoes),
  p(7, 0, 'active', 'Шкіряна куртка', 3900, 'clothes', 'Куртки', 'Вживане', 'Київ', 4.6, 14, 'Дмитро', '+380 66 321 54 76', 'Куртка з натуральної шкіри, розмір M. Носили один сезон, без дефектів.', IMG.jacket),
  p(8, 0, 'active', 'Диван сірий розкладний', 9800, 'home', 'Меблі', 'Вживане', 'Вінниця', 4.8, 27, 'Наталія', '+380 97 654 32 10', 'Зручний розкладний диван, тканина без плям. Самовивіз.', IMG.sofa),
  p(9, 0, 'active', 'Спортивне купе, 2018', 1650000, 'transport', 'Легкові авто', 'Вживане', 'Київ', 4.9, 7, 'АвтоЦентр', '+380 44 300 40 50', 'Автомобіль у відмінному стані, один власник, повна сервісна історія.', IMG.car),
  p(10, 1, 'active', 'Ноутбук Asus', 18500, 'electronics', 'Ноутбуки', 'Вживане', 'Київ', 4.9, 180, 'Андрій', '+380 50 123 45 67', 'Ноутбук Asus у хорошому стані, повний комплект. Батареї вистачає на 5–6 годин.', IMG.laptop, 142, 18),
  p(11, 0, 'active', 'Будинок 120 м² з ділянкою', 4500000, 'realty', 'Будинки', 'Вживане', 'Ужгород', 4.8, 5, 'Нерухомість Плюс', '+380 31 200 30 40', 'Сучасний будинок із земельною ділянкою 6 соток. Автономне опалення, гараж.', IMG.house),
  p(12, 1, 'inactive', 'Ноутбук Acer', 14000, 'electronics', 'Ноутбуки', 'Вживане', 'Київ', 4.8, 4, 'Андрій', '+380 50 123 45 67', 'Ноутбук для навчання та роботи.', IMG.laptop, 205, 12),
  p(13, 1, 'moderation', 'Навушники JBL', 1500, 'electronics', 'Аксесуари', 'Нове', 'Київ', 4.8, 0, 'Андрій', '+380 50 123 45 67', 'Нові бездротові навушники JBL.', IMG.headphones),
  p(14, 1, 'inactive', 'Кросівки Adidas', 1800, 'clothes', 'Взуття', 'Вживане', 'Київ', 4.8, 2, 'Андрій', '+380 50 123 45 67', 'Кросівки Adidas, 43 розмір.', IMG.shoes, 87, 6),
];

const sampleReviews = [
  { id: 1, userId: '0', author: 'Ірина М.', stars: 5, text: 'Все як в описі, продавець швидко відповідає. Рекомендую!', date: '12.10.2026' },
  { id: 2, userId: '0', author: 'Олег П.', stars: 4, text: 'Товар гарний, є невеликі сліди використання, але ціна справедлива.', date: '03.10.2026' },
];

// ---------- підключення ----------
function readBase() {
  if (process.env.VITE_API_URL) return process.env.VITE_API_URL;
  if (fs.existsSync('.env')) {
    const line = fs.readFileSync('.env', 'utf8').split(/\r?\n/).find((l) => l.startsWith('VITE_API_URL='));
    if (line) return line.slice('VITE_API_URL='.length).trim();
  }
  return '';
}
const BASE = readBase().replace(/\/$/, '');
if (!BASE) {
  console.error('Вкажіть адресу API у файлі .env (VITE_API_URL=...)');
  process.exit(1);
}

async function api(path, method = 'GET', body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (res.status === 404 && method === 'GET') return [];
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

const hash = (password) => crypto.createHash('sha256').update(`findsel:${password}`).digest('hex');

// ---------- наповнення ----------
const existing = await api('/users');
if (existing.length > 0 && !process.argv.includes('--force')) {
  console.log('У MockAPI вже є користувачі. Щоб додати демо-дані ще раз: npm run seed -- --force');
  process.exit(0);
}

const seller = await api('/users', 'POST', {
  name: 'Андрій', email: 'seller@findsel.test', phone: '+380 50 123 45 67',
  role: 'seller', twoFA: true, favorites: [], passwordHash: hash('Seller123'),
});
const buyer = await api('/users', 'POST', {
  name: 'Олена', email: 'buyer@findsel.test', phone: '+380 67 222 33 44',
  role: 'buyer', twoFA: false, favorites: [], passwordHash: hash('Buyer123'),
});
console.log(`Користувачі: seller id=${seller.id}, buyer id=${buyer.id}`);

const created = {};
for (const item of products) {
  const { owner, ...rest } = item;
  const saved = await api('/items', 'POST', {
    type: 'product',
    data: {
      ...rest,
      ownerId: owner === 'seller' ? String(seller.id) : '0',
      reviewList: sampleReviews,
    },
  });
  created[item.title] = { ...saved.data, id: saved.id };
  console.log(`Товар #${saved.id}: ${item.title}`);
}

const laptop = created['Ноутбук Asus'];
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const m = (id, from, text, min) => ({ id, fromUserId: String(from), text, createdAt: ago(min) });
await api('/items', 'POST', { type: 'chat', data: {
  productId: String(laptop.id), productTitle: laptop.title,
  productImage: laptop.image, productPrice: laptop.price,
  buyerId: String(buyer.id), buyerName: buyer.name,
  sellerId: String(seller.id), sellerName: seller.name,
  topic: '', email: '', reads: {}, createdAt: ago(30),
  messages: [
    m(1, buyer.id, 'Привіт! Чи можна оглянути ноутбук сьогодні?', 30),
    m(2, seller.id, 'Доброго дня! Так, можемо зустрітись після 17:00 або відправити FindGo-доставкою.', 20),
    m(3, buyer.id, 'Домовились, дякую!', 10),
  ],
} });
console.log('Готово! Демо-акаунти: seller@findsel.test / Seller123, buyer@findsel.test / Buyer123');
