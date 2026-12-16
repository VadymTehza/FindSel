import { buyer, seller } from '../../cypress/support/data.js';
import { stubPostUser, stubUsers } from '../../cypress/support/api.js';
import Auth from './Auth.jsx';

const email = () => cy.get('input[type=email]');
const password = () => cy.get('input[type=password]');
const submit = () => cy.get('form button[type=submit]');
const session = () => cy.window().its('localStorage').invoke('getItem', 'findsel:session');

describe('Auth: вхід', () => {
  it('показує форму входу', () => {
    cy.mountApp(<Auth mode="login" />);
    cy.contains('h1', 'Увійти');
    cy.contains('button', 'Увійти як покупець').should('have.attr', 'aria-pressed', 'true');
    cy.contains('button', 'Увійти як продавець').should('have.attr', 'aria-pressed', 'false');
    cy.contains('a', 'Немає акаунта? Зареєструватись').should('have.attr', 'href', '/register');
    cy.contains('seller@findsel.test / Seller123');
    cy.get('input:not([type])').should('not.exist');
  });

  it('перемикає роль', () => {
    cy.mountApp(<Auth mode="login" />);
    cy.contains('button', 'Увійти як продавець').click().should('have.attr', 'aria-pressed', 'true');
    cy.contains('button', 'Увійти як покупець').should('have.attr', 'aria-pressed', 'false');
  });

  it('перевіряє email та пароль', () => {
    cy.mountApp(<Auth mode="login" />);
    submit().click();
    cy.get('[role=alert]').should('contain', 'Введіть коректний email');
    email().type('seller@findsel.test');
    submit().click();
    cy.get('[role=alert]').should('contain', 'Введіть пароль');
  });

  it('входить як продавець і відкриває кабінет', () => {
    stubUsers([seller]);
    cy.mountApp(<Auth mode="login" />);
    cy.contains('button', 'Увійти як продавець').click();
    email().type('seller@findsel.test');
    password().type('Seller123');
    submit().click();
    cy.get('[data-cy=location]').should('have.text', '/profile/seller');
    session().should('eq', '1');
  });

  it('повертає на сторінку, з якої прийшов користувач', () => {
    stubUsers([buyer]);
    cy.mountApp(<Auth mode="login" />, { route: { pathname: '/login', state: { from: '/cart' } } });
    email().type('buyer@findsel.test');
    password().type('Buyer123');
    submit().click();
    cy.get('[data-cy=location]').should('have.text', '/cart');
  });

  it('відхиляє неправильний пароль', () => {
    stubUsers([seller]);
    cy.mountApp(<Auth mode="login" />);
    cy.contains('button', 'Увійти як продавець').click();
    email().type('seller@findsel.test');
    password().type('wrong');
    submit().click();
    cy.get('[role=alert]').should('contain', 'Невірний email або пароль');
    session().should('eq', null);
  });

  it('не пускає, якщо обрано не ту роль', () => {
    stubUsers([seller]);
    cy.mountApp(<Auth mode="login" />);
    email().type('seller@findsel.test');
    password().type('Seller123');
    submit().click();
    cy.get('[role=alert]').should('contain', 'зареєстровано як продавця');
    session().should('eq', null);
  });
});

describe('Auth: реєстрація', () => {
  const name = () => cy.get('input:not([type])');

  it('показує форму реєстрації', () => {
    cy.mountApp(<Auth mode="register" />);
    cy.contains('h1', 'Реєстрація');
    name().should('exist');
    cy.contains('button', 'Зареєструватись як покупець');
    cy.contains('a', 'Вже є акаунт? Увійти').should('have.attr', 'href', '/login');
    cy.contains('seller@findsel.test / Seller123').should('not.exist');
  });

  it('перевіряє ім’я та пароль', () => {
    cy.mountApp(<Auth mode="register" />);
    submit().click();
    cy.get('[role=alert]').should('contain', 'Вкажіть ім');
    name().type('Нова');
    email().type('nova@x.io');
    password().type('123');
    submit().click();
    cy.get('[role=alert]').should('contain', 'щонайменше 8 символів');
  });

  it('реєструє покупця', () => {
    stubUsers([]);
    stubPostUser({ ...buyer, id: '3', name: 'Нова' });
    cy.mountApp(<Auth mode="register" />);
    name().type('Нова');
    email().type('nova@x.io');
    password().type('password1');
    submit().click();
    cy.wait('@post-user').its('request.body').should('include', { name: 'Нова', email: 'nova@x.io', role: 'buyer' });
    cy.get('[data-cy=location]').should('have.text', '/profile/buyer');
    session().should('eq', '3');
  });

  it('реєструє продавця', () => {
    stubUsers([]);
    stubPostUser({ ...seller, id: '4', name: 'Продавець' });
    cy.mountApp(<Auth mode="register" />);
    cy.contains('button', 'Зареєструватись як продавець').click();
    name().type('Продавець');
    email().type('shop@x.io');
    password().type('password1');
    submit().click();
    cy.wait('@post-user').its('request.body.role').should('eq', 'seller');
    cy.get('[data-cy=location]').should('have.text', '/profile/seller');
  });

  it('не дозволяє зареєструвати наявний email', () => {
    stubUsers([buyer]);
    cy.mountApp(<Auth mode="register" />);
    name().type('Хтось');
    email().type('buyer@findsel.test');
    password().type('password1');
    submit().click();
    cy.get('[role=alert]').should('contain', 'Користувач із таким email уже існує');
  });
});
