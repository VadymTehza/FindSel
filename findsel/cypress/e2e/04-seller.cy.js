import { seller } from '../support/data.js';

const open = (path = '/profile/seller') => cy.visitAs(seller, path);

describe('E2E: кабінет продавця', () => {
  it('показує оголошення за статусами', () => {
    open();
    cy.contains('h1', 'Мої оголошення');
    cy.contains('[role=tab]', 'Активні (1)');
    cy.contains('[role=tab]', 'На модерації (1)');
    cy.contains('[role=tab]', 'Неактивні (1)');
    cy.contains('article', 'Ноутбук Asus');
    cy.contains('[role=tab]', 'На модерації').click();
    cy.contains('article', 'Нові навушники JBL').should('contain', 'На модерації');
    cy.contains('[role=tab]', 'Неактивні').click();
    cy.contains('article', 'Старий телевізор').contains('button', 'Активувати');
  });

  it('створює оголошення, яке потрапляє на модерацію', () => {
    open();
    cy.contains('a', '+ Створити оголошення').click();
    cy.location('pathname').should('eq', '/create');
    cy.contains('button', 'Опублікувати').click();
    cy.contains('Назва має містити щонайменше 3 символи');
    cy.contains('Оберіть категорію');

    cy.contains('label', 'Назва').find('input').type('Стіл обідній');
    cy.contains('label', 'Категорія').find('select').select('Дім і сад');
    cy.contains('label', 'Підкатегорія').find('select').select('Меблі');
    cy.contains('label', 'Опис').find('textarea').type('Дерев’яний стіл на чотирьох');
    cy.contains('label', 'Ціна').find('input').type('350');
    cy.contains('label', 'Місто').find('input').type('Львів');
    cy.contains('button', 'Нове').click();
    cy.contains('button', 'Опублікувати').click();

    cy.location('pathname').should('eq', '/profile/seller');
    cy.contains('Оголошення створено й відправлено на модерацію');
    cy.contains('[role=tab]', 'На модерації (2)').click();
    cy.contains('article', 'Стіл обідній').should('contain', 'На модерації');

    cy.get('@db').then((db) => {
      const product = db.items.find((i) => i.data.title === 'Стіл обідній');
      expect(product.type).to.eq('product');
      expect(product.data).to.include({ ownerId: '1', status: 'moderation', price: 350, city: 'Львів', category: 'home' });
    });
  });

  it('редагує оголошення, і зміни видно в каталозі', () => {
    open();
    cy.contains('button', 'Редагувати').click();
    cy.get('dialog').contains('label', 'Назва').find('input').clear().type('Ноутбук Asus Pro');
    cy.get('dialog').contains('label', 'Ціна').find('input').clear().type('350');
    cy.get('dialog').contains('button', 'Зберегти зміни').click();
    cy.contains('Зміни до «Ноутбук Asus Pro» збережено.');
    cy.get('dialog').should('not.exist');

    cy.visit('/');
    cy.contains('article', 'Ноутбук Asus Pro').should('contain', '350грн');
  });

  it('перевіряє поля під час редагування', () => {
    open();
    cy.contains('button', 'Редагувати').click();
    cy.get('dialog').contains('label', 'Назва').find('input').clear().type('ab');
    cy.get('dialog').contains('button', 'Зберегти зміни').click();
    cy.get('dialog').should('contain', 'Назва має містити щонайменше 3 символи');
  });

  it('запускає рекламу й піднімає оголошення нагору', () => {
    open();
    cy.contains('button', 'Рекламувати').click();
    cy.get('dialog').contains('label', 'Топ на 7 днів').click();
    cy.get('dialog').contains('button', 'Рекламувати за 179грн').click();
    cy.contains('рекламується: Топ на 7 днів.');
    cy.contains('Топ на 7 днів до');

    cy.visit('/');
    cy.get('article').first().should('contain', 'Ноутбук Asus');
  });

  it('деактивує оголошення, і воно зникає з каталогу', () => {
    open();
    cy.contains('button', 'Деактивувати').click();
    cy.contains('«Ноутбук Asus» перенесено до неактивних.');
    cy.contains('[role=tab]', 'Активні (0)');
    cy.contains('[role=tab]', 'Неактивні (2)');
    cy.contains('Активних оголошень поки немає.');

    cy.visit('/');
    cy.get('article').should('have.length', 5);
    cy.contains('article', 'Ноутбук Asus').should('not.exist');
  });

  it('знову активує неактивне оголошення', () => {
    open();
    cy.contains('[role=tab]', 'Неактивні').click();
    cy.contains('article', 'Старий телевізор').contains('button', 'Активувати').click();
    cy.contains('«Старий телевізор» знову активне.');
    cy.contains('[role=tab]', 'Активні (2)');

    cy.visit('/');
    cy.get('article').should('have.length', 7);
    cy.contains('article', 'Старий телевізор');
  });

  it('посилання «Переглянути на сайті» відкриває сторінку товару', () => {
    open();
    cy.contains('a', 'Переглянути на сайті').click();
    cy.location('pathname').should('eq', '/product/1');
    cy.contains('h1', 'Ноутбук Asus');
  });
});
