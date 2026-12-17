import { useState } from 'react';
import { buyer, seller } from '../../cypress/support/data.js';
import { stubPostUser, stubPutUser, stubUsers } from '../../cypress/support/api.js';
import { useAuth } from './useAuth.js';

function Probe() {
  const { user, loading, login, register, logout, updateProfile, updatePassword } = useAuth();
  const [message, setMessage] = useState('');
  const run = (promise) => promise.then(() => setMessage('ok'), (e) => setMessage(e.message));
  return (
    <div>
      <p data-cy="state">{loading ? 'loading' : user ? `${user.name}:${user.role}` : 'guest'}</p>
      <p data-cy="message">{message}</p>
      <button onClick={() => run(login('seller@findsel.test', 'Seller123'))}>login</button>
      <button onClick={() => run(login('seller@findsel.test', 'wrong'))}>bad-login</button>
      <button onClick={() => run(register({ name: 'Нова', email: 'n@x.io', password: 'password1', role: 'buyer' }))}>register</button>
      <button onClick={() => run(logout())}>logout</button>
      <button onClick={() => run(updateProfile({ name: 'Іван' }))}>rename</button>
      <button onClick={() => run(updatePassword('Seller123', 'NewPass123'))}>password</button>
    </div>
  );
}

describe('AuthProvider / useAuth', () => {
  it('без сесії користувач — гість', () => {
    cy.mountApp(<Probe />);
    cy.get('[data-cy=state]').should('have.text', 'guest');
  });

  it('відновлює сесію з localStorage', () => {
    cy.mountApp(<Probe />, { user: seller, userDelay: 300, protect: false });
    cy.get('[data-cy=state]').should('have.text', 'loading');
    cy.get('[data-cy=state]').should('have.text', 'Андрій:seller');
  });

  it('очищає недійсну сесію', () => {
    cy.intercept('GET', '/api/v1/users/1', { statusCode: 404, body: 'Not found' });
    cy.mountApp(<Probe />, { session: '1' });
    cy.get('[data-cy=state]').should('have.text', 'guest');
    cy.window().its('localStorage').invoke('getItem', 'findsel:session').should('eq', null);
  });

  it('login зберігає сесію', () => {
    stubUsers([seller]);
    cy.mountApp(<Probe />);
    cy.contains('button', 'login').click();
    cy.get('[data-cy=state]').should('have.text', 'Андрій:seller');
    cy.window().its('localStorage').invoke('getItem', 'findsel:session').should('eq', '1');
  });

  it('login з неправильним паролем повертає помилку', () => {
    stubUsers([seller]);
    cy.mountApp(<Probe />);
    cy.contains('button', 'bad-login').click();
    cy.get('[data-cy=message]').should('have.text', 'Невірний email або пароль');
    cy.get('[data-cy=state]').should('have.text', 'guest');
  });

  it('register створює користувача й входить', () => {
    stubUsers([]);
    stubPostUser({ ...buyer, id: '7', name: 'Нова' });
    cy.mountApp(<Probe />);
    cy.contains('button', 'register').click();
    cy.get('[data-cy=state]').should('have.text', 'Нова:buyer');
  });

  it('logout очищає сесію', () => {
    cy.mountApp(<Probe />, { user: seller, protect: false });
    cy.get('[data-cy=state]').should('have.text', 'Андрій:seller');
    cy.contains('button', 'logout').click();
    cy.get('[data-cy=state]').should('have.text', 'guest');
    cy.window().its('localStorage').invoke('getItem', 'findsel:session').should('eq', null);
  });

  it('updateProfile оновлює користувача', () => {
    stubPutUser('1');
    cy.mountApp(<Probe />, { user: seller, protect: false });
    cy.get('[data-cy=state]').should('have.text', 'Андрій:seller');
    cy.contains('button', 'rename').click();
    cy.get('[data-cy=state]').should('have.text', 'Іван:seller');
  });

  it('updatePassword зберігає новий хеш', () => {
    stubPutUser('1');
    cy.mountApp(<Probe />, { user: seller, protect: false });
    cy.get('[data-cy=state]').should('have.text', 'Андрій:seller');
    cy.contains('button', 'password').click();
    cy.get('[data-cy=message]').should('have.text', 'ok');
    cy.wait('@put-user-1').its('request.body.passwordHash').should('not.eq', seller.passwordHash);
  });
});
