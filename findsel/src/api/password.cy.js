import { SELLER_HASH } from '../../cypress/support/data.js';
import { hashPassword } from './password.js';

describe('hashPassword', () => {
  it('повертає SHA-256 у вигляді 64 hex-символів', () => {
    cy.then(() => hashPassword('Seller123')).should('match', /^[0-9a-f]{64}$/);
  });

  it('дає однаковий результат для однакового пароля', () => {
    cy.then(() => hashPassword('Seller123')).should('eq', SELLER_HASH);
  });

  it('різні паролі дають різні хеші', () => {
    cy.then(async () => (await hashPassword('a')) !== (await hashPassword('b'))).should('eq', true);
  });
});
