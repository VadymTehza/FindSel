import { buyer, chatRec, productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubPostItem, stubPutItem, stubUser } from '../../cypress/support/api.js';
import AskSellerDialog from './AskSellerDialog.jsx';

const product = { id: '5', title: 'Ноутбук Asus' };

describe('AskSellerDialog', () => {
  it('показує заголовок і назву товару', () => {
    cy.mountApp(<AskSellerDialog product={product} onClose={() => {}} onSent={() => {}} />, { user: buyer });
    cy.get('dialog').should('have.attr', 'open');
    cy.contains('h2', 'Задати питання продавцю');
    cy.contains('Ноутбук Asus');
  });

  it('не відправляє надто коротке питання', () => {
    const onSent = cy.stub().as('onSent');
    cy.mountApp(<AskSellerDialog product={product} onClose={() => {}} onSent={onSent} />, { user: buyer });
    cy.get('textarea').type('hi');
    cy.contains('button', 'Надіслати').click();
    cy.contains('Напишіть питання (щонайменше 5 символів)');
    cy.get('@onSent').should('not.have.been.called');
  });

  it('створює чат і відправляє питання', () => {
    const onSent = cy.stub().as('onSent');
    stubItem(productRec(5));
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(20));
    stubItem(chatRec(20));
    stubPutItem(20);
    cy.mountApp(<AskSellerDialog product={product} onClose={() => {}} onSent={onSent} />, { user: buyer });
    cy.get('textarea').type('Чи можливий торг?');
    cy.contains('button', 'Надіслати').click();
    cy.wait('@put-20').its('request.body.data.messages').should((messages) => {
      expect(messages[messages.length - 1]).to.include({ text: 'Чи можливий торг?', fromUserId: '2' });
    });
    cy.get('@onSent').should('have.been.calledOnce');
  });

  it('показує помилку сервера', () => {
    cy.intercept('GET', '/api/v1/items/5', { statusCode: 500, body: 'Помилка сервера тест' });
    cy.mountApp(<AskSellerDialog product={product} onClose={() => {}} onSent={() => {}} />, { user: buyer });
    cy.get('textarea').type('Чи можливий торг?');
    cy.contains('button', 'Надіслати').click();
    cy.contains('Помилка сервера тест');
  });

  it('закривається кнопкою «Скасувати»', () => {
    const onClose = cy.stub().as('onClose');
    cy.mountApp(<AskSellerDialog product={product} onClose={onClose} onSent={() => {}} />, { user: buyer });
    cy.contains('button', 'Скасувати').click();
    cy.get('@onClose').should('have.been.calledOnce');
  });
});
