import { buyer, chatRec, productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubPostItem, stubUser } from '../../cypress/support/api.js';
import { useStartChat } from './useStartChat.js';

function Probe({ id = '10' }) {
  const { start, error, loading } = useStartChat();
  return (
    <div>
      <button onClick={() => start(id)}>start</button>
      <p data-cy="loading">{String(loading)}</p>
      <p data-cy="error">{error}</p>
    </div>
  );
}

describe('useStartChat', () => {
  it('гостя відправляє на сторінку входу', () => {
    cy.mountApp(<Probe />, { route: '/product/10' });
    cy.contains('button', 'start').click();
    cy.get('[data-cy=location]').should('have.text', '/login');
  });

  it('створює чат і відкриває його', () => {
    stubItem(productRec(10));
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(20));
    cy.mountApp(<Probe />, { user: buyer });
    cy.get('[data-cy=location]').should('exist');
    cy.contains('button', 'start').click();
    cy.get('[data-cy=location]').should('have.text', '/chats?chat=20');
  });

  it('показує помилку, якщо писати самому собі', () => {
    stubItem(productRec(10, { ownerId: '2' }));
    cy.mountApp(<Probe />, { user: buyer });
    cy.contains('button', 'start').click();
    cy.get('[data-cy=error]').should('contain', 'власне оголошення');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });
});
