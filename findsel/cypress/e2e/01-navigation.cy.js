describe('E2E: навігація та каталог', () => {
  it('головна показує лише активні оголошення', () => {
    cy.visit('/');
    cy.get('article').should('have.length', 6);
    cy.contains('Оголошень: 6');
    cy.contains('Старий телевізор').should('not.exist');
    cy.contains('Нові навушники JBL').should('not.exist');
    cy.get('article').first().should('contain', 'Годинник CASIO');
  });

  it('шапка має посилання для гостя', () => {
    cy.visit('/');
    cy.contains('a', 'FindSel');
    cy.contains('a', 'Увійти');
    cy.contains('a', 'Зареєструватись');
    cy.contains('a', '+ Створити оголошення');
  });

  it('пошук знаходить оголошення й скидається', () => {
    cy.visit('/');
    cy.get('input[type=search]').type('вело{enter}');
    cy.location('search').should('contain', 'q=');
    cy.get('article').should('have.length', 1).and('contain', 'Велосипед');
    cy.contains('Пошук: вело');
    cy.get('[aria-label="Скинути пошук"]').click();
    cy.get('article').should('have.length', 6);
  });

  it('каталог фільтрує за категорією', () => {
    cy.visit('/');
    cy.contains('button', 'Каталог').click();
    cy.get('dialog').should('be.visible');
    cy.contains('button', 'Електроніка').click();
    cy.contains('button', 'Усе в «Електроніка»').click();
    cy.get('dialog').should('not.exist');
    cy.location('search').should('contain', 'category=electronics');
    cy.get('article').should('have.length', 2);
    cy.contains('Ноутбук Asus');
    cy.contains('Навушники Sony');
  });

  it('каталог фільтрує за підкатегорією', () => {
    cy.visit('/');
    cy.contains('button', 'Каталог').click();
    cy.contains('button', 'Електроніка').click();
    cy.contains('button', 'Ноутбуки').click();
    cy.location('search').should('contain', 'category=electronics').and('contain', 'sub=');
    cy.get('article').should('have.length', 1).and('contain', 'Ноутбук Asus');
    cy.contains('Електроніка / Ноутбуки');
  });

  it('відкриває сторінку товару з картки й повертається на головну', () => {
    cy.visit('/');
    cy.contains('article', 'Велосипед').find('h3').click();
    cy.location('pathname').should('eq', '/product/2');
    cy.contains('h1', 'Велосипед');
    cy.contains('450грн');
    cy.contains('Олена К.');
    cy.contains('Доступна FindGo-доставка');
    cy.contains('a', 'Головна').click();
    cy.location('pathname').should('eq', '/');
  });

  it('на сторінці товару показує схожі товари', () => {
    cy.visit('/product/1');
    cy.contains('h1', 'Ноутбук Asus');
    cy.contains('section', 'Схожі товари').should('contain', 'Навушники Sony');
  });

  it('кнопка «назад» у браузері зберігає фільтр', () => {
    cy.visit('/?category=transport');
    cy.get('article').should('have.length', 1);
    cy.contains('article', 'Велосипед').find('h3').click();
    cy.location('pathname').should('eq', '/product/2');
    cy.go('back');
    cy.location('search').should('contain', 'category=transport');
    cy.get('article').should('have.length', 1);
    cy.go('forward');
    cy.location('pathname').should('eq', '/product/2');
  });

  it('показує сторінку 404 для невідомої адреси', () => {
    cy.visit('/nothing/here');
    cy.contains('h1', 'Сторінку не знайдено');
    cy.contains('a', 'На головну').click();
    cy.location('pathname').should('eq', '/');
  });

  it('показує 404 для неіснуючого товару', () => {
    cy.visit('/product/999');
    cy.contains('h1', 'Сторінку не знайдено');
  });

  it('значки в шапці ведуть на кошик і вхід', () => {
    cy.visit('/');
    cy.get('a[aria-label^="Кошик"]').click();
    cy.location('pathname').should('eq', '/cart');
    cy.contains('Кошик порожній');
    cy.contains('a', 'Увійти').click();
    cy.location('pathname').should('eq', '/login');
    cy.contains('h1', 'Увійти');
  });

  it('внизу головної є блок служби підтримки', () => {
    cy.visit('/');
    cy.contains('h2', 'Служба підтримки').scrollIntoView().should('be.visible');
    cy.contains('0 800 000 000');
  });
});
