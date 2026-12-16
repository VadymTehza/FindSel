import { cartItem, cartWith } from '../../cypress/support/data.js';
import Cart from './Cart.jsx';

const withItem = (over = {}, promo = false) =>
  cy.mountApp(<Cart />, { cart: cartWith([cartItem({ title: 'Ноутбук Asus', price: 300, qty: 2, ...over })], promo) });
const row = (name) => cy.contains('dt', name).next('dd');

describe('Cart', () => {
  it('показує порожній кошик', () => {
    cy.mountApp(<Cart />);
    cy.contains('Кошик порожній');
    cy.contains('a', 'До каталогу').should('have.attr', 'href', '/');
  });

  it('показує товар, кількість і підсумок', () => {
    withItem();
    cy.contains('h1', 'Кошик(2)');
    cy.contains('h2 a', 'Ноутбук Asus').should('have.attr', 'href', '/product/10');
    cy.contains('600грн');
    cy.contains('300грн за шт.');
    row('Товари(2)').should('have.text', '600грн');
    row('Доставка(Нова пошта)').should('have.text', '95грн');
    row('Комісія FindGo-доставка').should('have.text', '50грн');
    cy.contains('strong', '745грн');
  });

  it('збільшує й зменшує кількість', () => {
    withItem();
    cy.get('[aria-label="Збільшити кількість"]').click();
    cy.contains('h1', 'Кошик(3)');
    row('Товари(3)').should('have.text', '900грн');
    cy.get('[aria-label="Зменшити кількість"]').click().click();
    cy.contains('h1', 'Кошик(1)');
  });

  it('не дозволяє менше 1 та більше 10', () => {
    withItem({ qty: 1 });
    cy.get('[aria-label="Зменшити кількість"]').should('be.disabled');
    cy.get('[aria-label="Збільшити кількість"]').should('not.be.disabled');
    withItem({ qty: 10 });
    cy.get('[aria-label="Збільшити кількість"]').should('be.disabled');
  });

  it('видаляє товар', () => {
    withItem();
    cy.get('[aria-label="Видалити Ноутбук Asus"]').click();
    cy.contains('Кошик порожній');
  });

  it('очищає кошик', () => {
    withItem();
    cy.contains('button', 'Очистити кошик').click();
    cy.contains('Кошик порожній');
  });

  it('відхиляє неправильний промокод', () => {
    withItem();
    cy.contains('button', 'Застосувати').should('be.disabled');
    cy.get('input[aria-label="Промокод"]').type('wrong');
    cy.contains('button', 'Застосувати').click();
    cy.contains('Такого промокоду не існує');
  });

  it('застосовує промокод і зменшує суму', () => {
    withItem();
    cy.get('input[aria-label="Промокод"]').type('find50');
    cy.contains('button', 'Застосувати').click();
    cy.contains('Промокод застосовано');
    row('Промокод').should('have.text', '-50грн');
    cy.contains('strong', '695грн');
  });

  it('прибирає промокод', () => {
    withItem({}, true);
    cy.contains('Промокод застосовано');
    cy.contains('button', 'Прибрати').click();
    cy.get('input[aria-label="Промокод"]').should('exist');
    cy.contains('strong', '745грн');
  });

  it('веде до оформлення замовлення', () => {
    withItem();
    cy.contains('button', 'Перейти до оформлення').click();
    cy.get('[data-cy=location]').should('have.text', '/checkout');
  });

  it('блокує оформлення без згоди з умовами', () => {
    withItem();
    cy.get('input[type=checkbox]').uncheck();
    cy.contains('button', 'Перейти до оформлення').should('be.disabled');
    cy.get('input[type=checkbox]').check();
    cy.contains('button', 'Перейти до оформлення').should('not.be.disabled');
  });
});
