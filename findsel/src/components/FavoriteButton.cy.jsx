import { buyer } from '../../cypress/support/data.js';
import { stubPutUser } from '../../cypress/support/api.js';
import FavoriteButton from './FavoriteButton.jsx';

// buyer.favorites = ['10']: кнопка «10» вже в обраному, кнопка «3» — ні
const both = (
  <>
    <FavoriteButton id="10" />
    <FavoriteButton id="3" />
  </>
);

describe('FavoriteButton', () => {
  it('гостя відправляє на сторінку входу', () => {
    cy.mountApp(<FavoriteButton id="3" />, { route: '/catalog' });
    cy.get('button')
      .should('have.attr', 'aria-pressed', 'false')
      .and('have.attr', 'aria-label', 'Додати в обране')
      .click();
    cy.get('[data-cy=location]').should('have.text', '/login');
  });

  it('показує, що товар уже в обраному', () => {
    cy.mountApp(<FavoriteButton id="10" />, { user: buyer });
    cy.get('button')
      .should('have.attr', 'aria-pressed', 'true')
      .and('have.attr', 'aria-label', 'Прибрати з обраного')
      .and('contain', '♥');
  });

  it('додає товар в обране й зберігає на сервері', () => {
    stubPutUser(buyer.id);
    cy.mountApp(both, { user: buyer });
    cy.get('button').eq(0).should('have.attr', 'aria-pressed', 'true'); // користувач завантажився
    cy.get('button').eq(1).click().should('have.attr', 'aria-pressed', 'true');
    cy.wait('@put-user-2').its('request.body.favorites').should('deep.eq', ['10', '3']);
  });

  it('прибирає товар з обраного', () => {
    stubPutUser(buyer.id);
    cy.mountApp(both, { user: buyer });
    cy.get('button').eq(0).should('have.attr', 'aria-pressed', 'true').click();
    cy.get('button').eq(0).should('have.attr', 'aria-pressed', 'false').and('contain', '♡');
    cy.wait('@put-user-2').its('request.body.favorites').should('deep.eq', []);
  });

  it('повертає стан назад, якщо сервер відмовив', () => {
    cy.intercept('PUT', '/api/v1/users/2', { statusCode: 500, body: 'Fail' }).as('fail');
    cy.mountApp(both, { user: buyer });
    cy.get('button').eq(0).should('have.attr', 'aria-pressed', 'true');
    cy.get('button').eq(1).click();
    cy.wait('@fail');
    cy.get('button').eq(1).should('have.attr', 'aria-pressed', 'false');
  });
});
