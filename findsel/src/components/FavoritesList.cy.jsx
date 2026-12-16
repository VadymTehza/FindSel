import { buyer, productRec } from '../../cypress/support/data.js';
import { stubList, stubListError, stubPutUser } from '../../cypress/support/api.js';
import FavoritesList from './FavoritesList.jsx';

const withFavorites = { ...buyer, favorites: ['1', '2'] };
const products = [productRec(1), productRec(2), productRec(3)];

describe('FavoritesList', () => {
  it('показує лише збережені товари', () => {
    stubList('product', products);
    cy.mountApp(<FavoritesList />, { user: withFavorites });
    cy.get('article').should('have.length', 2);
    cy.contains('Збережені товари (2)');
    cy.contains('h3', 'Товар 1');
    cy.contains('h3', 'Товар 2');
    cy.contains('h3', 'Товар 3').should('not.exist');
  });

  it('має посилання на сторінки товарів', () => {
    stubList('product', products);
    cy.mountApp(<FavoritesList />, { user: withFavorites });
    cy.contains('a', 'Переглянути').should('have.attr', 'href', '/product/1');
  });

  it('прибирає товар зі списку після кліку на серце', () => {
    stubList('product', products);
    stubPutUser('2');
    cy.mountApp(<FavoritesList />, { user: withFavorites });
    cy.get('article').should('have.length', 2);
    cy.get('button[aria-label="Прибрати з обраного"]').first().click();
    cy.get('article').should('have.length', 1);
    cy.wait('@put-user-2').its('request.body.favorites').should('deep.eq', ['2']);
  });

  it('показує порожній стан, якщо нічого не збережено', () => {
    stubList('product', products);
    cy.mountApp(<FavoritesList />, { user: { ...buyer, favorites: [] } });
    cy.contains('Тут поки порожньо.');
    cy.contains('a', 'До каталогу').should('have.attr', 'href', '/');
  });

  it('показує помилку завантаження', () => {
    stubListError('product');
    cy.mountApp(<FavoritesList />, { user: withFavorites });
    cy.get('[role=alert]').should('contain', 'Server is down');
  });
});
