import { Route, Routes } from 'react-router-dom';
import { buyer, chatRec, productRec, seller } from '../../cypress/support/data.js';
import { stubEmptyFilter, stubItem, stubList, stubPostItem, stubPutUser, stubUser } from '../../cypress/support/api.js';
import Product from './Product.jsx';

const page = (options = {}) =>
  cy.mountApp(
    <Routes>
      <Route path="/product/:id" element={<Product />} />
    </Routes>,
    { route: '/product/5', ...options }
  );

const main = productRec(5, { title: 'Ноутбук Asus', price: 300 });
const similar = [main, productRec(6, { title: 'Схожий товар' }), productRec(7, { title: 'Інша категорія', category: 'transport' })];

describe('Product', () => {
  beforeEach(() => {
    stubItem(main);
    stubList('product', similar);
  });

  it('показує інформацію про товар', () => {
    page();
    cy.contains('h1', 'Ноутбук Asus');
    cy.contains('300грн');
    cy.contains('★ 4.5 (2 відгуків)');
    cy.contains('Активне');
    cy.contains('Київ · Опубліковано нещодавно');
    cy.contains('Доступна FindGo-доставка');
    cy.contains('strong', 'Андрій');
    cy.contains('Опис тестового товару');
    cy.contains('Головна / Електроніка / Ноутбуки');
  });

  it('показує характеристики', () => {
    page();
    cy.contains('dt', 'Категорія').next('dd').should('have.text', 'Електроніка');
    cy.contains('dt', 'Підкатегорія').next('dd').should('have.text', 'Ноутбуки');
    cy.contains('dt', 'Стан').next('dd').should('have.text', 'Вживане');
    cy.contains('dt', 'Місто').next('dd').should('have.text', 'Київ');
  });

  it('показує відгуки', () => {
    page();
    cy.contains('h2', 'Відгуки');
    cy.contains('Ірина М.');
  });

  it('показує схожі товари з тієї ж категорії', () => {
    page();
    cy.contains('h3', 'Схожий товар');
    cy.contains('h3', 'Інша категорія').should('not.exist');
  });

  it('якщо схожих немає — показує повідомлення', () => {
    stubList('product', [main]);
    page();
    cy.contains('Схожих товарів поки немає.');
  });

  it('додає товар у кошик', () => {
    page();
    cy.contains('button', 'Додати в кошик').click();
    cy.contains('button', 'В кошику ✓ Перейти').click();
    cy.get('[data-cy=location]').should('have.text', '/cart');
  });

  it('«Купити з доставкою» додає товар і відкриває кошик', () => {
    page();
    cy.contains('button', 'Купити з доставкою').click();
    cy.get('[data-cy=location]').should('have.text', '/cart');
    cy.window().should((win) => {
      expect(JSON.parse(win.localStorage.getItem('findsel:cart')).items[0]).to.include({ id: '5', price: 300 });
    });
  });

  it('показує номер телефону продавця', () => {
    page();
    cy.contains('+380 50 123 45 67').should('not.exist');
    cy.contains('button', 'Подзвонити').click();
    cy.contains('button', '+380 50 123 45 67');
  });

  it('гостя відправляє на вхід при спробі додати в обране чи написати', () => {
    page();
    cy.contains('button', '♡ В обране').click();
    cy.get('[data-cy=location]').should('have.text', '/login');
  });

  it('гостя відправляє на вхід при натисканні «Написати»', () => {
    page();
    cy.contains('button', 'Написати').click();
    cy.get('[data-cy=location]').should('have.text', '/login');
  });

  it('користувач додає товар в обране', () => {
    stubPutUser('2');
    page({ user: buyer });
    cy.contains('button', '♡ В обране').click();
    cy.contains('button', '♥ В обраному');
    cy.wait('@put-user-2').its('request.body.favorites').should('deep.eq', ['10', '5']);
  });

  it('користувач відкриває чат із продавцем', () => {
    stubEmptyFilter('chat');
    stubUser(seller);
    stubPostItem(chatRec(20));
    page({ user: buyer });
    cy.contains('button', 'Написати').click();
    cy.get('[data-cy=location]').should('have.text', '/chats?chat=20');
  });

  it('продавець не може написати сам собі', () => {
    page({ user: seller });
    cy.contains('button', 'Написати').click();
    cy.get('[role=alert]').should('contain', 'власне оголошення');
  });

  it('відкриває й закриває діалог із питанням продавцю', () => {
    page({ user: buyer });
    cy.contains('button', 'Задати питання').click();
    cy.contains('h2', 'Задати питання продавцю');
    cy.contains('button', 'Скасувати').click();
    cy.get('dialog').should('not.exist');
  });

  it('показує 404, якщо товару не існує', () => {
    cy.intercept('GET', '/api/v1/items/5', { statusCode: 404, body: 'Not found' });
    page();
    cy.contains('h1', 'Сторінку не знайдено');
  });

  it('показує 404, якщо за цим id лежить не товар', () => {
    stubItem(chatRec(5));
    page();
    cy.contains('h1', 'Сторінку не знайдено');
  });

  it('показує помилку сервера з кнопкою повтору', () => {
    cy.intercept('GET', '/api/v1/items/5', { statusCode: 500, body: 'Збій сервера' });
    page();
    cy.get('[role=alert]').should('contain', 'Збій сервера');
    cy.contains('button', 'Спробувати ще раз');
  });
});
