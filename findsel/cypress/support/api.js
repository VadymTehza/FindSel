// Заглушки для запитів до MockAPI (VITE_API_URL=/api/v1 у скриптах тестів)
const API = '/api/v1';
const match = (method, path, query) => ({
  method,
  pathname: `${API}${path}`,
  ...(query ? { query } : {}),
});

// GET /items?type=...  -> список записів (порожній список MockAPI віддає як 404)
export const stubList = (type, records, alias = `list-${type}`) =>
  cy.intercept(match('GET', '/items', { type }), { body: records }).as(alias);

export const stubEmptyFilter = (type, alias = `empty-${type}`) =>
  cy.intercept(match('GET', '/items', { type }), { statusCode: 404, body: 'Not found' }).as(alias);

export const stubListError = (type, alias = `error-${type}`) =>
  cy.intercept(match('GET', '/items', { type }), { statusCode: 500, body: 'Server is down' }).as(alias);

// GET /items/:id
export const stubItem = (record, alias = `item-${record.id}`) =>
  cy.intercept(match('GET', `/items/${record.id}`), { body: record }).as(alias);

// PUT /items/:id  -> повертає те, що відправили
export const stubPutItem = (id, alias = `put-${id}`) =>
  cy
    .intercept(match('PUT', `/items/${id}`), (req) => req.reply({ body: { id: String(id), ...req.body } }))
    .as(alias);

// POST /items  -> повертає створений запис
export const stubPostItem = (record, alias = 'post-item') =>
  cy.intercept(match('POST', '/items'), { statusCode: 201, body: record }).as(alias);

// users
export const stubUser = (user, alias = `user-${user.id}`, delay = 0) =>
  cy.intercept(match('GET', `/users/${user.id}`), { body: user, delay }).as(alias);

export const stubUsers = (list, alias = 'users-list') =>
  cy.intercept(match('GET', '/users'), list.length ? { body: list } : { statusCode: 404, body: 'Not found' }).as(alias);

export const stubPutUser = (id, alias = `put-user-${id}`) =>
  cy
    .intercept(match('PUT', `/users/${id}`), (req) => req.reply({ body: { id: String(id), ...req.body } }))
    .as(alias);

export const stubPostUser = (user, alias = 'post-user') =>
  cy.intercept(match('POST', '/users'), { statusCode: 201, body: user }).as(alias);
