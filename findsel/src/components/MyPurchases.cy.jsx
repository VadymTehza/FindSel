import { buyer, chatRec, orderRec, productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubList, stubListError, stubPostItem, stubUser } from '../../cypress/support/api.js';
import MyPurchases from './MyPurchases.jsx';

describe('MyPurchases', () => {
  it('показує лише замовлення поточного користувача', () => {
    stubList('order', [orderRec(5), orderRec(6, { userId: '9' })]);
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.contains('Замовлення №5');
    cy.contains('Замовлення №6').should('not.exist');
  });

  it('показує деталі замовлення', () => {
    stubList('order', [orderRec(5)]);
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.contains('В дорозі');
    cy.contains('Ноутбук Asus × 2');
    cy.contains('600грн');
    cy.contains('FindGo-доставка · Київ, відділення 12 · ТТН: 20123456789');
    cy.contains('Разом: 745грн');
  });

  it('спочатку показує новіші замовлення', () => {
    stubList('order', [orderRec(5), orderRec(7, { createdAt: '2026-11-25T10:00:00.000Z' })]);
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.get('article').first().should('contain', 'Замовлення №7');
  });

  it('відкриває чат із продавцем', () => {
    stubList('order', [orderRec(5)]);
    stubItem(productRec(10));
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(20));
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.contains('button', 'Чат з продавцем').click();
    cy.get('[data-cy=location]').should('have.text', '/chats?chat=20');
  });

  it('показує порожній стан', () => {
    stubEmptyFilter('order');
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.contains('Замовлень поки немає.');
    cy.contains('a', 'До каталогу').should('have.attr', 'href', '/');
  });

  it('показує помилку завантаження', () => {
    stubListError('order');
    cy.mountApp(<MyPurchases />, { user: buyer });
    cy.get('[role=alert]').should('contain', 'Server is down');
  });
});
