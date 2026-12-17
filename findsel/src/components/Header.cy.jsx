import { buyer, cartItem, cartWith, seller } from '../../cypress/support/data.js';
import Header from './Header.jsx';

describe('Header', () => {
  it('для гостя показує вхід, реєстрацію й створення оголошення', () => {
    cy.mountApp(<Header />);
    cy.contains('a', 'FindSel').should('have.attr', 'href', '/');
    cy.contains('a', 'Увійти').should('have.attr', 'href', '/login');
    cy.contains('a', 'Зареєструватись').should('have.attr', 'href', '/register');
    cy.contains('a', '+ Створити оголошення').should('have.attr', 'href', '/create');
    cy.get('a[aria-label="Обране"]').should('have.attr', 'href', '/login');
  });

  it('для користувача показує його ім’я та посилання в кабінет', () => {
    cy.mountApp(<Header />, { user: seller });
    cy.contains('a', 'Андрій').should('have.attr', 'href', '/profile/seller');
    cy.get('a[aria-label="Обране"]').should('have.attr', 'href', '/profile/seller/favorites');
    cy.contains('a', 'Зареєструватись').should('not.exist');
  });

  it('для покупця веде в кабінет покупця', () => {
    cy.mountApp(<Header />, { user: buyer });
    cy.contains('a', 'Олена').should('have.attr', 'href', '/profile/buyer');
  });

  it('без товарів у кошику лічильника немає', () => {
    cy.mountApp(<Header />);
    cy.get('a[aria-label="Кошик, товарів: 0"]').should('exist');
    cy.get('a[aria-label^="Кошик"]').should('not.contain', '0');
  });

  it('показує кількість товарів у кошику', () => {
    cy.mountApp(<Header />, { cart: cartWith([cartItem({ qty: 2 }), cartItem({ id: '11', qty: 1 })]) });
    cy.get('a[aria-label="Кошик, товарів: 3"]').should('contain', '3');
  });

  it('пошук переходить на головну з параметром q', () => {
    cy.mountApp(<Header />, { route: '/cart' });
    cy.get('input[type=search]').type('ноут{enter}');
    cy.get('[data-cy=location]').should('have.text', `/?q=${encodeURIComponent('ноут')}`);
  });

  it('порожній пошук повертає на головну без параметрів', () => {
    cy.mountApp(<Header />, { route: '/?q=abc' });
    cy.get('input[type=search]').should('have.value', 'abc').clear().type('{enter}');
    cy.get('[data-cy=location]').should('have.text', '/');
  });
});
