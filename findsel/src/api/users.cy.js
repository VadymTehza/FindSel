import { buyer, seller } from '../../cypress/support/data.js';
import { stubPostUser, stubPutUser, stubUsers } from '../../cypress/support/api.js';
import { changePassword, findUserByEmail, loginUser, registerUser, saveUser } from './users.js';

const caught = (promise) => promise.then(() => null, (e) => e);
const valid = { name: 'Іван', email: 'new@user.io', password: 'password1', role: 'buyer' };

describe('api/users', () => {
  it('findUserByEmail точно звіряє email (MockAPI фільтрує за входженням)', () => {
    stubUsers([{ ...buyer, email: 'seller@findsel.test.ua' }, seller]);
    cy.then(() => findUserByEmail('SELLER@findsel.test')).its('id').should('eq', '1');
  });

  it('findUserByEmail повертає null, якщо нікого не знайдено (404)', () => {
    stubUsers([]);
    cy.then(() => findUserByEmail('nobody@x.io')).should('eq', null);
  });

  it('loginUser повертає користувача при правильному паролі', () => {
    stubUsers([seller]);
    cy.then(() => loginUser('seller@findsel.test', 'Seller123')).its('role').should('eq', 'seller');
  });

  it('loginUser відхиляє неправильний пароль і невідомий email', () => {
    stubUsers([seller]);
    cy.then(() => caught(loginUser('seller@findsel.test', 'wrong'))).its('status').should('eq', 401);
    stubUsers([]);
    cy.then(() => caught(loginUser('nobody@x.io', 'x'))).its('status').should('eq', 401);
  });

  it('registerUser перевіряє введені дані', () => {
    cy.then(() => caught(registerUser({ ...valid, name: 'І' }))).its('message').should('include', 'Ім’я');
    cy.then(() => caught(registerUser({ ...valid, email: 'bad' }))).its('message').should('include', 'email');
    cy.then(() => caught(registerUser({ ...valid, password: '123' }))).its('message').should('include', '8 символів');
    cy.then(() => caught(registerUser({ ...valid, role: 'admin' }))).its('message').should('include', 'роль');
  });

  it('registerUser не дозволяє дублікат email', () => {
    stubUsers([buyer]);
    cy.then(() => caught(registerUser({ ...valid, email: 'buyer@findsel.test' }))).its('status').should('eq', 409);
  });

  it('registerUser створює користувача з хешем пароля', () => {
    stubUsers([]);
    stubPostUser({ ...valid, id: '7' });
    cy.then(() => registerUser({ ...valid, email: 'NEW@user.io' }));
    cy.wait('@post-user').its('request.body').then((body) => {
      expect(body.email).to.eq('new@user.io');
      expect(body.passwordHash).to.match(/^[0-9a-f]{64}$/);
      expect(body).to.not.have.property('password');
      expect(body.favorites).to.deep.eq([]);
    });
  });

  it('saveUser перевіряє ім’я, телефон і email', () => {
    cy.then(() => caught(saveUser(buyer, { name: 'І' }))).its('status').should('eq', 400);
    cy.then(() => caught(saveUser(buyer, { phone: 'abc' }))).its('status').should('eq', 400);
    cy.then(() => caught(saveUser(buyer, { email: 'bad' }))).its('status').should('eq', 400);
  });

  it('saveUser не дозволяє email іншого користувача', () => {
    stubUsers([seller]);
    cy.then(() => caught(saveUser(buyer, { email: 'seller@findsel.test' }))).its('status').should('eq', 409);
  });

  it('saveUser зберігає повний запис через PUT', () => {
    stubPutUser(buyer.id);
    cy.then(() => saveUser(buyer, { name: 'Олена К.', favorites: ['1'] }));
    cy.wait('@put-user-2').its('request.body').should((body) => {
      expect(body.name).to.eq('Олена К.');
      expect(body.favorites).to.deep.eq(['1']);
      expect(body.email).to.eq(buyer.email);
    });
  });

  it('changePassword перевіряє поточний та новий пароль', () => {
    cy.then(() => caught(changePassword(buyer, 'wrong', 'NewPass123'))).its('status').should('eq', 400);
    cy.then(() => caught(changePassword(buyer, 'Buyer123', '123'))).its('message').should('include', '8 символів');
  });

  it('changePassword зберігає новий хеш', () => {
    stubPutUser(buyer.id);
    cy.then(() => changePassword(buyer, 'Buyer123', 'NewPass123'));
    cy.wait('@put-user-2').its('request.body.passwordHash').should('not.eq', buyer.passwordHash);
  });
});
