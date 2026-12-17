import { buyer, chatRec } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubList, stubListError, stubPutItem } from '../../cypress/support/api.js';
import Chats from './Chats.jsx';

const chatA = chatRec(1); // покупець 2 ↔ продавець «Андрій»; 1 непрочитане
const chatB = chatRec(2, {
  productId: '11',
  productTitle: 'Велосипед',
  sellerId: '5',
  sellerName: 'Марія',
  messages: [
    { id: 1, fromUserId: '5', text: 'Є в наявності', createdAt: '2026-11-21T10:00:00.000Z' },
    { id: 2, fromUserId: '5', text: 'Приїжджайте', createdAt: '2026-11-21T10:05:00.000Z' },
  ],
});
const strangers = chatRec(3, { buyerId: '9', sellerId: '8', buyerName: 'Хтось', sellerName: 'Хтось інший' });

const open = (route = '/chats') => {
  stubList('chat', [chatA, chatB, strangers]);
  stubItem(chatA);
  stubItem(chatB);
  stubPutItem(1);
  stubPutItem(2);
  cy.mountApp(<Chats />, { user: buyer, route });
};
const messageBox = () => cy.get('input[aria-label="Повідомлення"]');

describe('Chats', () => {
  it('показує лише чати поточного користувача', () => {
    open();
    cy.contains('button', 'Андрій');
    cy.contains('button', 'Марія');
    cy.contains('Хтось').should('not.exist');
  });

  it('показує товар, останнє повідомлення й лічильник непрочитаних', () => {
    open();
    cy.contains('button', 'Андрій').should('contain', 'Ноутбук Asus').and('contain', 'Ви: Привіт, ноутбук ще є?').and('contain', '1');
  });

  it('спочатку відкриває найновіший чат', () => {
    open();
    cy.get('section[aria-label="Чат з Марія"]').within(() => {
      cy.contains('Марія');
      cy.contains('Продавець');
      cy.contains('Є в наявності');
      cy.contains('a', 'Велосипед').should('have.attr', 'href', '/product/11');
      cy.contains('300грн');
    });
  });

  it('позначає прочитаними повідомлення відкритого чату', () => {
    open();
    cy.wait('@put-2').its('request.body.data.reads').should('deep.eq', { 2: 2 });
  });

  it('перемикає чат і показує свої та чужі повідомлення по-різному', () => {
    open();
    cy.contains('button', 'Андрій').click();
    cy.get('[data-cy=location]').should('have.text', '/chats?chat=1');
    cy.contains('ol li', 'Привіт, ноутбук ще є?').should('have.css', 'align-self', 'flex-end');
    cy.contains('ol li', 'Доброго дня!').should('have.css', 'align-self', 'flex-start');
  });

  it('відкриває чат за параметром адреси', () => {
    open('/chats?chat=1');
    cy.get('section[aria-label="Чат з Андрій"]').should('exist');
  });

  it('відправляє повідомлення', () => {
    open();
    cy.wait('@put-2'); // позначення прочитаним
    cy.contains('button', 'Надіслати').should('be.disabled');
    messageBox().type('Дякую');
    cy.contains('button', 'Надіслати').click();
    cy.wait('@put-2').its('request.body.data.messages').should((messages) => {
      expect(messages[messages.length - 1]).to.include({ text: 'Дякую', fromUserId: '2' });
    });
    messageBox().should('have.value', '');
  });

  it('показує помилку, якщо повідомлення не відправлено', () => {
    open();
    cy.intercept('PUT', '/api/v1/items/2', { statusCode: 500, body: 'Збій відправки' });
    messageBox().type('Дякую');
    cy.contains('button', 'Надіслати').click();
    cy.get('[role=alert]').should('contain', 'Збій відправки');
    messageBox().should('have.value', 'Дякую');
  });

  it('показує порожній стан', () => {
    stubEmptyFilter('chat');
    cy.mountApp(<Chats />, { user: buyer });
    cy.contains('Чатів поки немає.');
    cy.contains('Оберіть чат зі списку.');
  });

  it('показує помилку завантаження списку', () => {
    stubListError('chat');
    cy.mountApp(<Chats />, { user: buyer });
    cy.get('[role=alert]').should('contain', 'Server is down');
  });
});
