import { buyer, cartItem, cartWith } from '../../cypress/support/data.js';
import { stubPostItem } from '../../cypress/support/api.js';
import Checkout from './Checkout.jsx';

const cart = cartWith([cartItem({ id: '10', title: 'Ноутбук Asus', price: 300, qty: 2 })]);
const city = () => cy.contains('label', 'Місто').find('input');
const branch = () => cy.contains('label', 'Відділення').find('input');
const submit = () => cy.contains('button', 'Оформити замовлення');
const open = (options = {}) => cy.mountApp(<Checkout />, { user: buyer, cart, ...options });

describe('Checkout', () => {
  it('показує порожній кошик', () => {
    open({ cart: undefined });
    cy.contains('h1', 'Кошик порожній');
    cy.contains('a', 'До каталогу').should('have.attr', 'href', '/');
  });

  it('показує контактні дані й підсумок', () => {
    open();
    cy.contains('Олена');
    cy.contains('+380 67 222 33 44');
    cy.contains('Ноутбук Asus');
    cy.contains('Кількість: 2');
    cy.contains('dt', 'Товар(и):').next('dd').should('have.text', '600грн');
    cy.contains('dt', 'Доставка:').next('dd').should('have.text', '95грн');
    cy.contains('dt', 'Комісія FindGo:').next('dd').should('have.text', '50грн');
    cy.contains('dt', 'Промокод:').next('dd').should('have.text', '0грн');
    cy.contains('strong', '745грн');
  });

  it('враховує промокод із кошика', () => {
    open({ cart: cartWith(cart.items, true) });
    cy.contains('dt', 'Промокод:').next('dd').should('have.text', '-50грн');
    cy.contains('strong', '695грн');
  });

  it('має посилання назад до кошика', () => {
    open();
    cy.contains('a', 'Назад до кошика').should('have.attr', 'href', '/cart');
  });

  it('вимагає місто та відділення', () => {
    open();
    submit().click();
    cy.get('[role=alert]').should('contain', 'Вкажіть місто та відділення доставки');
  });

  it('вимагає згоду з умовами', () => {
    open();
    city().type('Київ');
    branch().type('№ 12');
    cy.contains('label', 'Погоджуюсь з умовами').find('input').uncheck();
    submit().click();
    cy.get('[role=alert]').should('contain', 'Потрібно погодитись з умовами');
  });

  it('дозволяє вибрати спосіб доставки та оплати', () => {
    open();
    cy.get('input[name=d]').should('have.length', 3);
    cy.get('input[name=d][value=courier]').check().should('be.checked');
    cy.get('input[name=p][value=cash]').should('be.checked');
    cy.get('input[name=p][value=card]').check().should('be.checked');
  });

  it('оформлює замовлення й очищає кошик', () => {
    stubPostItem({ id: '30', type: 'order', data: { total: 745, ttn: '20123456789' } });
    open();
    city().type('Київ');
    branch().type('№ 12');
    cy.get('input[name=p][value=card]').check();
    cy.get('textarea').type('Подзвоніть заздалегідь');
    submit().click();
    cy.wait('@post-item').its('request.body').should((body) => {
      expect(body.type).to.eq('order');
      expect(body.data).to.include({ userId: '2', total: 745, payment: 'card', comment: 'Подзвоніть заздалегідь' });
      expect(body.data.items[0]).to.include({ productId: '10', qty: 2 });
      expect(body.data.address).to.deep.eq({ city: 'Київ', branch: '№ 12' });
    });
    cy.contains('h1', 'Замовлення №30 оформлено');
    cy.contains('Сума до оплати: 745грн. ТТН: 20123456789');
    cy.contains('a', 'Мої покупки').should('have.attr', 'href', '/profile/buyer');
    cy.window().should((win) => {
      expect(JSON.parse(win.localStorage.getItem('findsel:cart')).items).to.have.length(0);
    });
  });

  it('показує помилку сервера й не очищає кошик', () => {
    cy.intercept('POST', '/api/v1/items', { statusCode: 500, body: 'Збій оформлення' });
    open();
    city().type('Київ');
    branch().type('12');
    submit().click();
    cy.get('[role=alert]').should('contain', 'Збій оформлення');
    cy.contains('Кількість: 2');
  });
});
