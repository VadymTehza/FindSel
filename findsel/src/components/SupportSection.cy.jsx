import { stubPostItem } from '../../cypress/support/api.js';
import SupportSection from './SupportSection.jsx';

const field = (label, tag = 'input') => cy.contains('label', label).find(tag);

function fillForm() {
  field('Ім').type('Ірина');
  field('Email').type('irina@example.com');
  field('Тема', 'select').select('Інше');
  field('Повідомлення', 'textarea').type('Не можу оплатити замовлення, допоможіть');
}

describe('SupportSection', () => {
  it('показує контакти та посилання на чат', () => {
    cy.mountApp(<SupportSection />);
    cy.contains('h2', 'Служба підтримки');
    cy.contains('0 800 000 000');
    cy.contains('support@findsel.example');
    cy.contains('Щодня 09:00–21:00');
    cy.contains('a', 'Написати в чат').should('have.attr', 'href', '/chats');
    cy.contains('2026 FindSel');
  });

  it('має список тем звернення', () => {
    cy.mountApp(<SupportSection />);
    field('Тема', 'select').find('option').should('have.length', 5);
  });

  it('перевіряє поля форми', () => {
    cy.mountApp(<SupportSection />);
    cy.contains('button', 'Надіслати').click();
    cy.contains('Вкажіть ім');
    cy.contains('Введіть коректний email');
    cy.contains('Опишіть питання (щонайменше 10 символів)');
  });

  it('відправляє звернення на сервер', () => {
    stubPostItem({ id: '9', type: 'support', data: {} });
    cy.mountApp(<SupportSection />);
    fillForm();
    cy.contains('button', 'Надіслати').click();
    cy.wait('@post-item').its('request.body').should((body) => {
      expect(body.type).to.eq('support');
      expect(body.data).to.include({ email: 'irina@example.com', topic: 'Інше', buyerName: 'Ірина', buyerId: '' });
      expect(body.data.messages[0]).to.include({ text: 'Не можу оплатити замовлення, допоможіть', fromUserId: 'guest' });
    });
    cy.contains('Дякуємо! Звернення надіслано');
  });

  it('після відправки можна написати ще раз', () => {
    stubPostItem({ id: '9', type: 'support', data: {} });
    cy.mountApp(<SupportSection />);
    fillForm();
    cy.contains('button', 'Надіслати').click();
    cy.contains('button', 'Написати ще').click();
    cy.contains('button', 'Надіслати');
    field('Email').should('have.value', '');
  });

  it('показує помилку сервера', () => {
    cy.intercept('POST', '/api/v1/items', { statusCode: 500, body: 'Сервер недоступний' }).as('fail');
    cy.mountApp(<SupportSection />);
    fillForm();
    cy.contains('button', 'Надіслати').click();
    cy.wait('@fail');
    cy.get('[role=alert]').should('contain', 'Сервер недоступний');
  });
});
