// Стан-повна імітація MockAPI.io для E2E-тестів: ресурси users та items,
// id-рядки, фільтр за входженням, 404 на порожній результат фільтра.
// Застосунок працює як у браузері користувача, а «сервер» — ця копія.
import { buyer, productRec, seller } from './data.js';

const clone = (value) => JSON.parse(JSON.stringify(value));
const PAGING = ['page', 'limit', 'sortBy', 'order', 'search'];

const outsider = (name, phone) => ({ name, rating: 4.7, phone });

const seedItems = () => [
  productRec(1, { title: 'Ноутбук Asus', price: 300, ownerId: '1' }),
  productRec(2, { title: 'Велосипед', price: 450, category: 'transport', sub: 'Велосипеди', ownerId: '0', seller: outsider('Олена К.', '+380 67 111 22 33') }),
  productRec(3, { title: 'Куртка шкіряна', price: 200, category: 'clothes', sub: 'Куртки', ownerId: '0', seller: outsider('Дмитро', '+380 66 222 33 44') }),
  productRec(4, { title: 'Навушники Sony', price: 250, category: 'electronics', sub: 'Аксесуари', ownerId: '0', seller: outsider('Максим', '+380 93 333 44 55') }),
  productRec(5, { title: 'Диван сірий', price: 400, category: 'home', sub: 'Меблі', ownerId: '0', seller: outsider('Наталія', '+380 97 444 55 66') }),
  productRec(6, { title: 'Годинник CASIO', price: 150, category: 'accessories', sub: 'Годинники', ownerId: '0', seller: outsider('Лайк шоп', '+380 63 555 66 77') }),
  productRec(7, { title: 'Старий телевізор', price: 100, status: 'inactive', ownerId: '1' }),
  productRec(8, { title: 'Нові навушники JBL', price: 120, status: 'moderation', ownerId: '1' }),
];

export function createDb() {
  const items = seedItems();
  return {
    users: [clone(seller), { ...clone(buyer), favorites: [] }],
    items,
    seq: { users: 2, items: items.length },
  };
}

export function handle(db, req) {
  const url = new URL(req.url);
  const [, , , resource, id] = url.pathname.split('/'); // /api/v1/<resource>/<id>
  const table = resource === 'users' ? db.users : resource === 'items' ? db.items : null;
  if (!table) return req.reply({ statusCode: 404, body: 'Not found' });

  if (req.method === 'GET' && !id) {
    let list = table;
    let filtered = false;
    url.searchParams.forEach((value, key) => {
      if (PAGING.includes(key)) return;
      filtered = true;
      list = list.filter((r) => String(r[key] ?? '').toLowerCase().includes(value.toLowerCase()));
    });
    if (filtered && list.length === 0) return req.reply({ statusCode: 404, body: 'Not found' });
    return req.reply({ statusCode: 200, body: clone(list) });
  }

  const record = id ? table.find((r) => r.id === id) : null;
  if (req.method === 'GET') {
    return record ? req.reply({ statusCode: 200, body: clone(record) }) : req.reply({ statusCode: 404, body: 'Not found' });
  }
  if (req.method === 'POST') {
    db.seq[resource] += 1;
    const created = { ...clone(req.body), id: String(db.seq[resource]) };
    table.push(created);
    return req.reply({ statusCode: 201, body: clone(created) });
  }
  if (req.method === 'PUT') {
    if (!record) return req.reply({ statusCode: 404, body: 'Not found' });
    Object.assign(record, clone(req.body), { id });
    return req.reply({ statusCode: 200, body: clone(record) });
  }
  if (req.method === 'DELETE') {
    const index = table.findIndex((r) => r.id === id);
    if (index < 0) return req.reply({ statusCode: 404, body: 'Not found' });
    return req.reply({ statusCode: 200, body: clone(table.splice(index, 1)[0]) });
  }
  return req.reply({ statusCode: 405, body: 'Method not allowed' });
}

export function installMockApi(db) {
  cy.intercept(/\/api\/v1\//, (req) => handle(db, req));
}
