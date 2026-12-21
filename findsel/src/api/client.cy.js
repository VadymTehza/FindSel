import { ApiError, request, requestList } from './client.js';

const caught = (promise) => promise.then(() => null, (e) => e);

describe('api/client', () => {
  it('повертає розібраний JSON', () => {
    cy.intercept('GET', '/api/v1/ping', { body: { ok: true } });
    cy.then(() => request('/ping')).should('deep.eq', { ok: true });
  });

  it('повертає null для порожньої відповіді', () => {
    cy.intercept('GET', '/api/v1/empty', { statusCode: 200, body: '' });
    cy.then(() => request('/empty')).should('eq', null);
  });

  it('кидає ApiError з текстом сервера', () => {
    cy.intercept('GET', '/api/v1/boom', { statusCode: 500, body: 'Boom' });
    cy.then(() => caught(request('/boom'))).then((e) => {
      expect(e).to.be.instanceOf(ApiError);
      expect(e.status).to.eq(500);
      expect(e.message).to.eq('Boom');
    });
  });

  it('бере повідомлення з JSON-помилки', () => {
    cy.intercept('GET', '/api/v1/bad', { statusCode: 400, body: { message: 'Погані дані' } });
    cy.then(() => caught(request('/bad'))).its('message').should('eq', 'Погані дані');
  });

  it('requestList перетворює 404 на порожній список', () => {
    cy.intercept('GET', '/api/v1/none', { statusCode: 404, body: 'Not found' });
    cy.then(() => requestList('/none')).should('deep.eq', []);
  });

  it('requestList пропускає інші помилки', () => {
    cy.intercept('GET', '/api/v1/fail', { statusCode: 500, body: 'x' });
    cy.then(() => caught(requestList('/fail'))).its('status').should('eq', 500);
  });

  it('повідомляє про відсутність зв’язку', () => {
    cy.intercept('GET', '/api/v1/net', { forceNetworkError: true });
    cy.then(() => caught(request('/net'))).then((e) => {
      expect(e.status).to.eq(0);
      expect(e.message).to.include('Немає зв');
    });
  });

  it('скасований запит кидає AbortError', () => {
    cy.intercept('GET', '/api/v1/slow', { body: {}, delay: 500 });
    cy.then(() => {
      const controller = new AbortController();
      const promise = request('/slow', { signal: controller.signal });
      controller.abort();
      return caught(promise);
    })
      .its('name')
      .should('eq', 'AbortError');
  });

  it('розгортає запис ресурсу items у плаский об’єкт', () => {
    cy.intercept('GET', '/api/v1/items/5', { body: { id: '5', type: 'product', data: { title: 'A' } } });
    cy.then(() => request('/items/5')).should('deep.eq', { title: 'A', id: '5', type: 'product' });
  });

  it('у списку items лишає лише записи потрібного типу', () => {
    cy.intercept({ method: 'GET', pathname: '/api/v1/items' }, {
      body: [
        { id: '1', type: 'chat', data: { a: 1 } },
        { id: '2', type: 'support', data: { a: 2 } },
      ],
    });
    cy.then(() => request('/items?type=chat')).then((list) => {
      expect(list).to.have.length(1);
      expect(list[0]).to.include({ id: '1', type: 'chat', a: 1 });
    });
  });

  it('загортає тіло запису items у { type, data }', () => {
    cy.intercept('POST', '/api/v1/items', (req) => req.reply({ statusCode: 201, body: { id: '9', ...req.body } })).as('post');
    cy.then(() => request('/items', { method: 'POST', body: { id: 'x', type: 'product', title: 'X' } }));
    cy.wait('@post').its('request.body').should('deep.eq', { type: 'product', data: { title: 'X' } });
  });

  it('не чіпає тіло інших ресурсів', () => {
    cy.intercept('POST', '/api/v1/users', (req) => req.reply({ body: req.body })).as('post');
    cy.then(() => request('/users', { method: 'POST', body: { name: 'A' } }));
    cy.wait('@post').its('request.body').should('deep.eq', { name: 'A' });
  });
});
