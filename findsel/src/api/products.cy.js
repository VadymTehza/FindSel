import { chatRec, productRec, seller, buyer } from '../../cypress/support/data.js';
import { stubItem, stubPostItem, stubPutItem } from '../../cypress/support/api.js';
import { addReview, createProduct, getProduct, updateProduct } from './products.js';

const caught = (promise) => promise.then(() => null, (e) => e);
const form = { title: 'Диван', price: '500', category: 'home', sub: 'Меблі', condition: 'Нове', city: 'Київ', description: ' Опис ', image: '' };

describe('api/products', () => {
  it('createProduct перевіряє форму', () => {
    expect(() => createProduct(seller, { ...form, title: 'a' })).to.throw('Назва');
    expect(() => createProduct(seller, { ...form, price: '0' })).to.throw('ціну');
    expect(() => createProduct(seller, { ...form, category: '' })).to.throw('категорію');
    expect(() => createProduct(seller, { ...form, city: ' ' })).to.throw('місто');
  });

  it('createProduct створює оголошення на модерації', () => {
    stubPostItem(productRec(40));
    cy.then(() => createProduct(seller, form));
    cy.wait('@post-item').its('request.body').then(({ type, data }) => {
      expect(type).to.eq('product');
      expect(data).to.include({ status: 'moderation', ownerId: '1', price: 500, title: 'Диван', description: 'Опис' });
      expect(data.image).to.include('picsum.photos');
      expect(data.reviewList).to.deep.eq([]);
    });
  });

  it('createProduct задає стан «Нове» лише для значення «Нове»', () => {
    stubPostItem(productRec(41));
    cy.then(() => createProduct(seller, { ...form, condition: 'щось' }));
    cy.wait('@post-item').its('request.body.data.condition').should('eq', 'Вживане');
  });

  it('getProduct відхиляє записи іншого типу', () => {
    stubItem(chatRec(9));
    cy.then(() => caught(getProduct('9'))).its('status').should('eq', 404);
  });

  it('getProduct повертає товар', () => {
    stubItem(productRec(5));
    cy.then(() => getProduct('5')).its('title').should('eq', 'Товар 5');
  });

  it('updateProduct змінює статус і зберігає решту полів', () => {
    stubItem(productRec(5));
    stubPutItem(5);
    cy.then(() => updateProduct('5', { status: 'inactive' }));
    cy.wait('@put-5').its('request.body').then(({ type, data }) => {
      expect(type).to.eq('product');
      expect(data.status).to.eq('inactive');
      expect(data.title).to.eq('Товар 5');
    });
  });

  it('updateProduct рахує дату закінчення реклами', () => {
    stubItem(productRec(5));
    stubPutItem(5);
    cy.then(() => updateProduct('5', { promo: { label: 'Топ на 3 дні', days: 3 } }));
    cy.wait('@put-5').its('request.body.data.promo').then((promo) => {
      expect(promo.label).to.eq('Топ на 3 дні');
      expect(new Date(promo.until).getTime()).to.be.greaterThan(Date.now());
    });
  });

  it('updateProduct приводить ціну до числа', () => {
    stubItem(productRec(5));
    stubPutItem(5);
    cy.then(() => updateProduct('5', { price: '700' }));
    cy.wait('@put-5').its('request.body.data.price').should('eq', 700);
  });

  it('updateProduct перевіряє змінені поля', () => {
    stubItem(productRec(5));
    cy.then(() => caught(updateProduct('5', { title: 'a' }))).its('status').should('eq', 400);
    cy.then(() => caught(updateProduct('5', { price: 0 }))).its('status').should('eq', 400);
    cy.then(() => caught(updateProduct('5', { city: ' ' }))).its('status').should('eq', 400);
  });

  it('addReview перевіряє оцінку й текст', () => {
    cy.then(() => caught(addReview('5', buyer, { stars: 0, text: 'Чудовий товар' }))).its('status').should('eq', 400);
    cy.then(() => caught(addReview('5', buyer, { stars: 6, text: 'Чудовий товар' }))).its('status').should('eq', 400);
    cy.then(() => caught(addReview('5', buyer, { stars: 5, text: 'ок' }))).its('status').should('eq', 400);
  });

  it('addReview додає відгук і перераховує рейтинг', () => {
    stubItem(productRec(5)); // рейтинг 4.5 за 2 відгуки
    stubPutItem(5);
    cy.then(() => addReview('5', buyer, { stars: 5, text: '  Все чудово  ' }));
    cy.wait('@put-5').its('request.body.data').then((data) => {
      expect(data.reviews).to.eq(3);
      expect(data.rating).to.eq(4.7);
      expect(data.reviewList).to.have.length(3);
      expect(data.reviewList[0]).to.include({ author: 'Олена', stars: 5, text: 'Все чудово' });
    });
  });
});
