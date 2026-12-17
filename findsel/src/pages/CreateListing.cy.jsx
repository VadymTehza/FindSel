import { productRec, seller } from '../../cypress/support/data.js';
import { stubPostItem } from '../../cypress/support/api.js';
import CreateListing from './CreateListing.jsx';

const field = (label, tag = 'input') => cy.contains('label', label).find(tag);
const open = () => cy.mountApp(<CreateListing />, { user: seller });

function fillValid() {
  field('Назва').type('Диван сірий');
  field('Категорія', 'select').select('Дім і сад');
  field('Підкатегорія', 'select').select('Меблі');
  field('Опис', 'textarea').type('Розкладний диван');
  field('Ціна').type('500');
  field('Місто').type('Львів');
}

describe('CreateListing', () => {
  it('показує форму', () => {
    open();
    cy.contains('h1', 'Створити оголошення');
    ['Назва', 'Категорія', 'Підкатегорія', 'Опис', 'Ціна', 'Місто', 'Посилання на фото'].forEach((label) => cy.contains('label', label));
    cy.contains('button', 'Опублікувати');
    cy.contains('a', 'Скасувати').should('have.attr', 'href', '/');
  });

  it('перевіряє обов’язкові поля', () => {
    open();
    cy.contains('button', 'Опублікувати').click();
    cy.contains('Назва має містити щонайменше 3 символи');
    cy.contains('Оберіть категорію');
    cy.contains('Вкажіть ціну більше нуля');
    cy.contains('Вкажіть місто');
  });

  it('підкатегорія залежить від категорії', () => {
    open();
    field('Підкатегорія', 'select').should('be.disabled');
    field('Категорія', 'select').select('Електроніка');
    field('Підкатегорія', 'select').should('not.be.disabled').find('option').should('have.length', 4);
    field('Підкатегорія', 'select').select('Смартфони');
    field('Категорія', 'select').select('Транспорт');
    field('Підкатегорія', 'select').should('have.value', '');
  });

  it('обмежує довжину назви', () => {
    open();
    field('Назва').should('have.attr', 'maxlength', '70');
  });

  it('перемикає стан товару', () => {
    open();
    cy.contains('button', 'Вживане').should('have.attr', 'aria-pressed', 'true');
    cy.contains('button', 'Нове').click().should('have.attr', 'aria-pressed', 'true');
    cy.contains('button', 'Вживане').should('have.attr', 'aria-pressed', 'false');
  });

  it('показує попередній перегляд фото', () => {
    open();
    field('Посилання на фото').type('https://example.com/photo.jpg');
    cy.get('img[alt="Попередній перегляд"]').should('have.attr', 'src', 'https://example.com/photo.jpg');
  });

  it('публікує оголошення й відкриває кабінет продавця', () => {
    stubPostItem(productRec(40));
    open();
    fillValid();
    cy.contains('button', 'Нове').click();
    cy.contains('button', 'Опублікувати').click();
    cy.wait('@post-item').its('request.body').should((body) => {
      expect(body.type).to.eq('product');
      expect(body.data).to.include({ title: 'Диван сірий', category: 'home', sub: 'Меблі', price: 500, city: 'Львів', condition: 'Нове', status: 'moderation', ownerId: '1' });
    });
    cy.get('[data-cy=location]').should('have.text', '/profile/seller');
  });

  it('показує помилку сервера', () => {
    cy.intercept('POST', '/api/v1/items', { statusCode: 500, body: 'Збій публікації' });
    open();
    fillValid();
    cy.contains('button', 'Опублікувати').click();
    cy.get('[role=alert]').should('contain', 'Збій публікації');
    cy.get('[data-cy=location]').should('have.text', '/');
  });
});
