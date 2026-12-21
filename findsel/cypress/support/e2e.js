import { createDb, installMockApi } from './mockApi.js';

// cy.mockApi() — чиста «база» MockAPI для кожного тесту; доступна як cy.get('@db')
Cypress.Commands.add('mockApi', () => {
  const db = createDb();
  installMockApi(db);
  return cy.wrap(db, { log: false }).as('db');
});

// cy.visitAs(user, path) — відкриває сторінку, одразу залогінений (сесія в localStorage)
Cypress.Commands.add('visitAs', (user, path = '/') => {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem('findsel:session', String(user.id));
    },
  });
});

// cy.loginUI(email, password, role) — вхід через форму (потрібно бути на /login)
Cypress.Commands.add('loginUI', (email, password, role = 'buyer') => {
  cy.contains('button', role === 'seller' ? 'Увійти як продавець' : 'Увійти як покупець').click();
  cy.get('input[type=email]').type(email);
  cy.get('input[type=password]').type(password);
  cy.get('form button[type=submit]').click();
});

// Перед кожним тестом — нова «база даних»
beforeEach(() => {
  cy.mockApi();
});
