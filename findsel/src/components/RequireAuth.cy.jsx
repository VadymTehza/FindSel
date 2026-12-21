import { buyer, seller } from '../../cypress/support/data.js';
import RequireAuth from './RequireAuth.jsx';

const secret = <p>Секретна сторінка</p>;

describe('RequireAuth', () => {
  it('гостя відправляє на сторінку входу', () => {
    cy.mountApp(<RequireAuth>{secret}</RequireAuth>, { route: '/checkout' });
    cy.get('[data-cy=location]').should('have.text', '/login');
    cy.contains('Секретна сторінка').should('not.exist');
  });

  it('показує вміст авторизованому користувачеві', () => {
    cy.mountApp(<RequireAuth>{secret}</RequireAuth>, { user: buyer });
    cy.contains('Секретна сторінка');
  });

  it('показує завантаження, поки відновлюється сесія', () => {
    cy.mountApp(<RequireAuth>{secret}</RequireAuth>, { user: seller, userDelay: 400 });
    cy.contains('Завантаження…');
    cy.contains('Секретна сторінка');
  });

  it('пускає користувача з потрібною роллю', () => {
    cy.mountApp(<RequireAuth role="seller">{secret}</RequireAuth>, { user: seller });
    cy.contains('Секретна сторінка');
  });

  it('відмовляє користувачеві з іншою роллю', () => {
    cy.mountApp(<RequireAuth role="seller">{secret}</RequireAuth>, { user: buyer });
    cy.contains('h1', 'Недостатньо прав');
    cy.contains('«продавець»');
    cy.contains('a', 'На головну').should('have.attr', 'href', '/');
    cy.contains('Секретна сторінка').should('not.exist');
  });

  it('пише потрібну роль покупця', () => {
    cy.mountApp(<RequireAuth role="buyer">{secret}</RequireAuth>, { user: seller });
    cy.contains('«покупець»');
  });
});
