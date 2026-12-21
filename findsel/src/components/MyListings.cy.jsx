import { productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubList, stubListError, stubPutItem } from '../../cypress/support/api.js';
import MyListings from './MyListings.jsx';

const mine = [
  productRec(1, { title: 'Ноутбук Asus' }),
  productRec(2, { title: 'Велосипед', status: 'moderation' }),
  productRec(3, { title: 'Годинник', status: 'inactive' }),
  productRec(4, { title: 'Чужий товар', ownerId: '9' }),
];

const setup = (records = mine) => {
  stubList('product', records);
  cy.mountApp(<MyListings />, { user: seller });
};

describe('MyListings', () => {
  it('показує лічильники вкладок лише для власних оголошень', () => {
    setup();
    cy.contains('[role=tab]', 'Активні (1)');
    cy.contains('[role=tab]', 'На модерації (1)');
    cy.contains('[role=tab]', 'Неактивні (1)');
    cy.contains('Чужий товар').should('not.exist');
  });

  it('на вкладці «Активні» показує оголошення з діями', () => {
    setup();
    cy.contains('h3', 'Ноутбук Asus');
    cy.contains('300грн');
    cy.contains('Переглядів: 5 · В обраному: 1');
    cy.contains('a', 'Переглянути на сайті').should('have.attr', 'href', '/product/1');
    ['Рекламувати', 'Редагувати', 'Деактивувати'].forEach((name) => cy.contains('button', name));
  });

  it('на вкладці «На модерації» немає реклами', () => {
    setup();
    cy.contains('[role=tab]', 'На модерації').click();
    cy.contains('h3', 'Велосипед');
    cy.contains('strong', 'На модерації');
    cy.contains('button', 'Редагувати');
    cy.contains('button', 'Рекламувати').should('not.exist');
  });

  it('на вкладці «Неактивні» можна активувати оголошення', () => {
    setup();
    cy.contains('[role=tab]', 'Неактивні').click();
    cy.contains('h3', 'Годинник');
    cy.contains('button', 'Активувати');
  });

  it('деактивує оголошення', () => {
    setup();
    stubItem(mine[0]);
    stubPutItem(1);
    cy.contains('button', 'Деактивувати').click();
    cy.wait('@put-1').its('request.body.data.status').should('eq', 'inactive');
    cy.contains('«Ноутбук Asus» перенесено до неактивних.');
  });

  it('активує неактивне оголошення', () => {
    setup();
    stubItem(mine[2]);
    stubPutItem(3);
    cy.contains('[role=tab]', 'Неактивні').click();
    cy.contains('button', 'Активувати').click();
    cy.wait('@put-3').its('request.body.data.status').should('eq', 'active');
    cy.contains('«Годинник» знову активне.');
  });

  it('редагує оголошення через діалог', () => {
    setup();
    stubItem(mine[0]);
    stubPutItem(1);
    cy.contains('button', 'Редагувати').click();
    cy.contains('h2', 'Редагувати оголошення');
    cy.contains('label', 'Назва').find('input').clear().type('Новий');
    cy.contains('button', 'Зберегти зміни').click();
    cy.wait('@put-1').its('request.body.data.title').should('eq', 'Новий');
    cy.contains('Зміни до «Новий» збережено.');
    cy.get('dialog').should('not.exist');
  });

  it('запускає рекламу', () => {
    setup();
    stubItem(mine[0]);
    stubPutItem(1);
    cy.contains('button', 'Рекламувати').click();
    cy.contains('h2', 'Рекламувати оголошення');
    cy.contains('button', 'Рекламувати за 99грн').click();
    cy.wait('@put-1').its('request.body.data.promo.label').should('eq', 'Топ на 3 дні');
    cy.contains('Оголошення «Ноутбук Asus» рекламується: Топ на 3 дні.');
  });

  it('показує, що оголошення рекламується', () => {
    setup([productRec(1, { promo: { label: 'Топ на 3 дні', until: '2030-01-01T00:00:00.000Z' } })]);
    cy.contains('Топ на 3 дні до');
  });

  it('показує помилку, якщо збереження не вдалось', () => {
    setup();
    stubItem(mine[0]);
    cy.intercept('PUT', '/api/v1/items/1', { statusCode: 500, body: 'Збій збереження' });
    cy.contains('button', 'Деактивувати').click();
    cy.get('[role=alert]').should('contain', 'Збій збереження');
  });

  it('автоматично активує оголошення після «модерації»', () => {
    const stale = productRec(2, { title: 'Велосипед', status: 'moderation', createdAt: 0 });
    stubItem(stale);
    stubPutItem(2);
    setup([stale]);
    cy.wait('@put-2').its('request.body.data.status').should('eq', 'active');
  });

  it('показує порожній стан із посиланням на створення', () => {
    stubEmptyFilter('product');
    cy.mountApp(<MyListings />, { user: seller });
    cy.contains('Активних оголошень поки немає.');
    cy.contains('a', 'Створити оголошення').should('have.attr', 'href', '/create');
  });

  it('показує помилку завантаження з кнопкою повтору', () => {
    stubListError('product');
    cy.mountApp(<MyListings />, { user: seller });
    cy.get('[role=alert]').should('contain', 'Server is down');
    cy.contains('button', 'Спробувати ще раз');
  });
});
