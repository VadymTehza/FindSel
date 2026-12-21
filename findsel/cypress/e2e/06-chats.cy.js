import { buyer, seller } from '../support/data.js';

const message = () => cy.get('input[aria-label="Повідомлення"]');
const send = (text) => {
  message().type(text);
  cy.contains('button', 'Надіслати').click();
  cy.contains('ol li', text);
};

describe('E2E: чати', () => {
  it('гостя відправляє на вхід при спробі написати продавцю', () => {
    cy.visit('/product/1');
    cy.contains('button', 'Написати').click();
    cy.location('pathname').should('eq', '/login');
  });

  it('продавець не може написати сам собі', () => {
    cy.visitAs(seller, '/product/1');
    cy.contains('button', 'Написати').click();
    cy.get('[role=alert]').should('contain', 'власне оголошення');
  });

  it('покупець і продавець листуються між собою', () => {
    // покупець пише продавцю
    cy.visitAs(buyer, '/product/1');
    cy.contains('button', 'Написати').click();
    cy.location('pathname').should('eq', '/chats');
    cy.location('search').should('match', /chat=\d+/);
    cy.get('section[aria-label="Чат з Андрій"]').should('contain', 'Ноутбук Asus');
    cy.contains('Повідомлень поки немає');
    send('Доброго дня, ноутбук ще актуальний?');

    // продавець бачить повідомлення й відповідає
    cy.clearLocalStorage();
    cy.visitAs(seller, '/chats');
    cy.get('section[aria-label="Чат з Олена"]');
    cy.contains('ol li', 'Доброго дня, ноутбук ще актуальний?');
    send('Так, актуальний. Можемо зустрітись сьогодні.');

    // покупець бачить відповідь
    cy.clearLocalStorage();
    cy.visitAs(buyer, '/chats');
    cy.contains('ol li', 'Так, актуальний. Можемо зустрітись сьогодні.');
    cy.contains('ol li', 'Доброго дня, ноутбук ще актуальний?');

    cy.get('@db').then((db) => {
      const chats = db.items.filter((i) => i.type === 'chat');
      expect(chats).to.have.length(1);
      expect(chats[0].data.buyerId).to.eq('2');
      expect(chats[0].data.sellerId).to.eq('1');
      expect(chats[0].data.messages).to.have.length(2);
    });
  });

  it('повторне «Написати» відкриває той самий чат', () => {
    cy.visitAs(buyer, '/product/1');
    cy.contains('button', 'Написати').click();
    cy.location('search').should('match', /chat=\d+/);
    send('Перше повідомлення');
    cy.go('back');
    cy.contains('button', 'Написати').click();
    cy.contains('ol li', 'Перше повідомлення');
    cy.get('@db').then((db) => {
      expect(db.items.filter((i) => i.type === 'chat')).to.have.length(1);
    });
  });

  it('сторонній продавець відповідає автоматично', () => {
    cy.visitAs(buyer, '/product/2');
    cy.contains('button', 'Написати').click();
    cy.get('section[aria-label="Чат з Олена К."]');
    send('Добрий день, торг можливий?');
    cy.contains('ol li', /Доброго дня|Вітаю|Дякую за інтерес/, { timeout: 20000 });
  });

  it('показує список чатів і перемикає між ними', () => {
    cy.visitAs(buyer, '/product/1');
    cy.contains('button', 'Написати').click();
    send('Питання про ноутбук');
    cy.visit('/product/2');
    cy.contains('button', 'Написати').click();
    send('Питання про велосипед');

    cy.contains('button', 'Андрій').click();
    cy.contains('ol li', 'Питання про ноутбук');
    cy.contains('button', 'Олена К.').click();
    cy.contains('ol li', 'Питання про велосипед');
  });

  it('порожній список чатів показує підказку', () => {
    cy.visitAs(buyer, '/chats');
    cy.contains('Чатів поки немає.');
    cy.contains('Оберіть чат зі списку.');
  });
});
