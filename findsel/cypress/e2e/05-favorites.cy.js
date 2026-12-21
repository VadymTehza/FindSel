import { buyer } from '../support/data.js';


describe('E2E: обране', () => {
  it('гостя відправляє на вхід при спробі додати в обране', () => {
    cy.visit('/');
    cy.contains('article', 'Навушники Sony').find('button[aria-label="Додати в обране"]').click();
    cy.location('pathname').should('eq', '/login');
  });

  it('додає товар в обране й показує його в кабінеті', () => {
    cy.visitAs(buyer, '/');
    cy.contains('article', 'Навушники Sony').find('button[aria-label="Додати в обране"]').click();
    cy.contains('article', 'Навушники Sony').find('button[aria-pressed=true]');

    cy.contains('a', 'Олена').click();
    cy.contains('a', 'Обране').click();
    cy.location('pathname').should('eq', '/profile/buyer/favorites');
    cy.contains('Збережені товари (1)');
    cy.contains('article', 'Навушники Sony');

    cy.get('@db').then((db) => {
      expect(db.users.find((u) => u.id === '2').favorites).to.deep.eq(['4']);
    });
  });

  it('прибирає товар зі списку обраного', () => {
    cy.visitAs(buyer, '/');
    cy.contains('article', 'Диван сірий').find('button[aria-label="Додати в обране"]').click();
    cy.contains('article', 'Диван сірий').find('button[aria-pressed=true]');
    cy.visit('/profile/buyer/favorites');
    cy.contains('Збережені товари (1)');
    cy.contains('article', 'Диван сірий').find('button[aria-label="Прибрати з обраного"]').click();
    cy.contains('Тут поки порожньо.');
  });

  it('обране зберігається після оновлення сторінки', () => {
    cy.visitAs(buyer, '/');
    cy.contains('article', 'Годинник CASIO').find('button[aria-label="Додати в обране"]').click();
    cy.contains('article', 'Годинник CASIO').find('button[aria-pressed=true]');
    cy.reload();
    cy.contains('article', 'Годинник CASIO').find('button[aria-pressed=true]');
  });

  it('можна додати в обране зі сторінки товару', () => {
    cy.visitAs(buyer, '/product/2');
    cy.contains('button', '♡ В обране').click();
    cy.contains('button', '♥ В обраному');
    cy.visit('/profile/buyer/favorites');
    cy.contains('article', 'Велосипед');
  });

  it('порожній розділ показує підказку', () => {
    cy.visitAs(buyer, '/profile/buyer/favorites');
    cy.contains('Тут поки порожньо.');
    cy.contains('a', 'До каталогу').click();
    cy.location('pathname').should('eq', '/');
  });
});
