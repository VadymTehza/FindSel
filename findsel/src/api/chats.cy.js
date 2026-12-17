import { buyer, chatRec, productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubList, stubPostItem, stubPutItem, stubUser } from '../../cypress/support/api.js';
import { askSeller, getChat, markRead, sendMessage, startChat } from './chats.js';

const caught = (promise) => promise.then(() => null, (e) => e);

describe('api/chats', () => {
  it('startChat не дозволяє писати самому собі', () => {
    stubItem(productRec(10, { ownerId: '1' }));
    cy.then(() => caught(startChat(seller, '10'))).then((e) => {
      expect(e.status).to.eq(400);
      expect(e.message).to.include('власне');
    });
  });

  it('startChat повертає наявний чат', () => {
    stubItem(productRec(10));
    stubList('chat', [chatRec(7, { productId: '10', buyerId: '2' })]);
    cy.then(() => startChat(buyer, '10')).its('id').should('eq', '7');
  });

  it('startChat створює чат із продавцем-користувачем', () => {
    stubItem(productRec(10));
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(8));
    cy.then(() => startChat(buyer, '10'));
    cy.wait('@post-item').its('request.body').then(({ type, data }) => {
      expect(type).to.eq('chat');
      expect(data).to.include({ productId: '10', buyerId: '2', sellerId: '1', sellerName: 'Андрій', buyerName: 'Олена' });
      expect(data.messages).to.deep.eq([]);
    });
  });

  it('startChat створює чат зі сторонім продавцем (без акаунта)', () => {
    stubItem(productRec(3, { ownerId: '0', seller: { name: 'TechStore', rating: 5, phone: '' } }));
    stubEmptyFilter('chat');
    stubPostItem(chatRec(9, { sellerId: '0' }));
    cy.then(() => startChat(buyer, '3'));
    cy.wait('@post-item').its('request.body.data').should((data) => {
      expect(data.sellerId).to.eq('0');
      expect(data.sellerName).to.eq('TechStore');
    });
  });

  it('sendMessage перевіряє текст', () => {
    cy.then(() => caught(sendMessage('8', buyer, '   '))).its('status').should('eq', 400);
    cy.then(() => caught(sendMessage('8', buyer, 'a'.repeat(1001)))).its('message').should('include', 'задовге');
  });

  it('sendMessage додає повідомлення й позначає його прочитаним', () => {
    stubItem(chatRec(8));
    stubPutItem(8);
    cy.then(() => sendMessage('8', buyer, ' Привіт '));
    cy.wait('@put-8').its('request.body.data').then((data) => {
      expect(data.messages).to.have.length(3);
      const last = data.messages[2];
      expect(last).to.include({ fromUserId: '2', text: 'Привіт' });
      expect(data.reads['2']).to.eq(last.id);
    });
  });

  it('сторонній продавець відповідає автоматично', () => {
    stubItem(chatRec(8, { sellerId: '0' }));
    stubPutItem(8);
    cy.then(() => sendMessage('8', buyer, 'Торг можливий?'));
    cy.wait('@put-8');
    cy.wait('@put-8', { timeout: 8000 }).its('request.body.data.messages').should((messages) => {
      expect(messages[messages.length - 1].fromUserId).to.eq('0');
    });
  });

  it('markRead зберігає id останнього прочитаного повідомлення', () => {
    stubItem(chatRec(8));
    stubPutItem(8);
    cy.then(() => markRead('8', buyer));
    cy.wait('@put-8').its('request.body.data.reads').should('deep.eq', { 2: 2 });
  });

  it('markRead нічого не робить, якщо все вже прочитано або чат порожній', () => {
    stubItem(chatRec(8, { reads: { 2: 2 } }));
    cy.then(() => markRead('8', buyer)).its('id').should('eq', '8');
    stubItem(chatRec(9, { messages: [] }));
    cy.then(() => markRead('9', buyer)).its('id').should('eq', '9');
  });

  it('getChat повертає чат', () => {
    stubItem(chatRec(8));
    cy.then(() => getChat('8')).its('productTitle').should('eq', 'Ноутбук Asus');
  });

  it('askSeller створює чат і відправляє перше повідомлення', () => {
    stubItem(productRec(10));
    stubItem(chatRec(8));
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(8));
    stubPutItem(8);
    cy.then(() => askSeller(buyer, '10', 'Чи можливий торг?'));
    cy.wait('@put-8').its('request.body.data.messages').should('have.length', 3);
  });
});
