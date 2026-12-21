import { productRec } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubList, stubListError } from '../../cypress/support/api.js';
import Home from './Home.jsx';

const products = [
  productRec(1, { title: 'Ноутбук Asus', category: 'electronics', sub: 'Ноутбуки' }),
  productRec(2, { title: 'Велосипед', category: 'transport', sub: 'Велосипеди' }),
  productRec(3, { title: 'Куртка', category: 'clothes', sub: 'Куртки' }),
  productRec(4, { title: 'Прихований', status: 'inactive' }),
];

const home = (route = '/', records = products) => {
  stubList('product', records);
  cy.mountApp(<Home />, { route });
};

describe('Home', () => {
  it('показує лише активні оголошення та їх кількість', () => {
    home();
    cy.get('article').should('have.length', 3);
    cy.contains('Оголошень: 3');
    cy.contains('Прихований').should('not.exist');
  });

  it('спочатку показує новіші оголошення', () => {
    home();
    cy.get('article').first().should('contain', 'Куртка');
  });

  it('піднімає рекламовані оголошення нагору', () => {
    home('/', [
      productRec(1, { title: 'Ноутбук Asus', promo: { label: 'Топ на 3 дні', until: '2030-01-01T00:00:00.000Z' } }),
      productRec(2, { title: 'Велосипед' }),
    ]);
    cy.get('article').first().should('contain', 'Ноутбук Asus');
  });

  it('показує завантаження', () => {
    cy.intercept({ method: 'GET', pathname: '/api/v1/items', query: { type: 'product' } }, { body: [], delay: 400 });
    cy.mountApp(<Home />);
    cy.contains('Завантаження…');
  });

  it('фільтрує за категорією з адреси', () => {
    home('/?category=transport');
    cy.get('article').should('have.length', 1).and('contain', 'Велосипед');
    cy.contains('Транспорт');
    cy.contains('Оголошень: 1');
  });

  it('фільтрує за підкатегорією й показує її у «чіпі»', () => {
    home('/?category=electronics&sub=Ноутбуки');
    cy.get('article').should('have.length', 1).and('contain', 'Ноутбук Asus');
    cy.contains('Електроніка / Ноутбуки');
  });

  it('шукає за назвою без урахування регістру', () => {
    home('/?q=ВЕЛО');
    cy.get('article').should('have.length', 1).and('contain', 'Велосипед');
    cy.contains('Пошук: ВЕЛО');
  });

  it('скидає категорію кнопкою ×', () => {
    home('/?category=transport');
    cy.get('article').should('have.length', 1);
    cy.get('[aria-label="Скинути категорію"]').click();
    cy.get('article').should('have.length', 3);
    cy.get('[data-cy=location]').should('have.text', '/');
  });

  it('скидає пошук кнопкою ×', () => {
    home('/?q=вело');
    cy.get('[aria-label="Скинути пошук"]').click();
    cy.get('article').should('have.length', 3);
  });

  it('відкриває каталог і обирає категорію', () => {
    home();
    cy.contains('button', 'Каталог').click();
    cy.get('dialog').should('have.attr', 'open');
    cy.contains('button', 'Транспорт').click();
    cy.contains('button', 'Усе в «Транспорт»').click();
    cy.get('dialog').should('not.exist');
    cy.get('[data-cy=location]').should('have.text', '/?category=transport');
    cy.get('article').should('have.length', 1);
  });

  it('закриває каталог', () => {
    home();
    cy.contains('button', 'Каталог').click();
    cy.get('[aria-label="Закрити каталог"]').click();
    cy.get('dialog').should('not.exist');
  });

  it('показує порожній стан', () => {
    stubEmptyFilter('product');
    cy.mountApp(<Home />);
    cy.contains('Нічого не знайдено.');
    cy.contains('Оголошень: 0');
  });

  it('показує помилку завантаження', () => {
    stubListError('product');
    cy.mountApp(<Home />);
    cy.get('[role=alert]').should('contain', 'Server is down');
  });

  it('містить блок служби підтримки', () => {
    home();
    cy.contains('h2', 'Служба підтримки');
  });
});
