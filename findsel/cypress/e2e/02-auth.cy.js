import { buyer, seller } from '../support/data.js';

const register = (name, email, password, role = 'buyer') => {
  cy.visit('/register');
  if (role === 'seller') cy.contains('button', 'Зареєструватись як продавець').click();
  cy.get('input:not([type])').type(name);
  cy.get('input[type=email]').type(email);
  cy.get('input[type=password]').type(password);
  cy.get('form button[type=submit]').click();
};

describe('E2E: реєстрація, вхід і доступ', () => {
  it('реєструє покупця й відкриває його кабінет', () => {
    register('Іван Тестовий', 'ivan@test.io', 'password123');
    cy.location('pathname').should('eq', '/profile/buyer');
    cy.contains('h1', 'Мої покупки');
    cy.contains('aside strong', 'Іван Тестовий');
    cy.get('@db').then((db) => {
      const user = db.users.find((u) => u.email === 'ivan@test.io');
      expect(user.role).to.eq('buyer');
      expect(user.passwordHash).to.match(/^[0-9a-f]{64}$/);
      expect(user).to.not.have.property('password');
    });
  });

  it('реєструє продавця', () => {
    register('Петро Продавець', 'petro@test.io', 'password123', 'seller');
    cy.location('pathname').should('eq', '/profile/seller');
    cy.contains('h1', 'Мої оголошення');
  });

  it('не реєструє наявний email', () => {
    register('Хтось', 'seller@findsel.test', 'password123');
    cy.get('[role=alert]').should('contain', 'Користувач із таким email уже існує');
    cy.location('pathname').should('eq', '/register');
  });

  it('перевіряє поля реєстрації', () => {
    cy.visit('/register');
    cy.get('form button[type=submit]').click();
    cy.get('[role=alert]').should('contain', 'Вкажіть ім');
    cy.get('input:not([type])').type('Нова');
    cy.get('input[type=email]').type('nova@test.io');
    cy.get('input[type=password]').type('123');
    cy.get('form button[type=submit]').click();
    cy.get('[role=alert]').should('contain', 'щонайменше 8 символів');
  });

  it('входить покупець', () => {
    cy.visit('/login');
    cy.loginUI(buyer.email, 'Buyer123');
    cy.location('pathname').should('eq', '/profile/buyer');
    cy.contains('a', 'Олена');
  });

  it('входить продавець', () => {
    cy.visit('/login');
    cy.loginUI(seller.email, 'Seller123', 'seller');
    cy.location('pathname').should('eq', '/profile/seller');
    cy.contains('h1', 'Мої оголошення');
  });

  it('відхиляє неправильний пароль', () => {
    cy.visit('/login');
    cy.loginUI(buyer.email, 'WrongPass1');
    cy.get('[role=alert]').should('contain', 'Невірний email або пароль');
    cy.location('pathname').should('eq', '/login');
  });

  it('не пускає з неправильною роллю', () => {
    cy.visit('/login');
    cy.loginUI(seller.email, 'Seller123', 'buyer');
    cy.get('[role=alert]').should('contain', 'зареєстровано як продавця');
  });

  it('зберігає вхід після оновлення сторінки', () => {
    cy.visit('/login');
    cy.loginUI(buyer.email, 'Buyer123');
    cy.location('pathname').should('eq', '/profile/buyer');
    cy.reload();
    cy.contains('a', 'Олена');
    cy.contains('h1', 'Мої покупки');
  });

  it('виходить із акаунта', () => {
    cy.visitAs(buyer, '/profile/buyer');
    cy.contains('button', 'Вийти').click();
    cy.location('pathname').should('eq', '/login');
    cy.visit('/');
    cy.contains('a', 'Увійти');
    cy.window().its('localStorage').invoke('getItem', 'findsel:session').should('eq', null);
  });

  it('закриті сторінки відправляють гостя на вхід', () => {
    ['/checkout', '/create', '/chats', '/profile'].forEach((path) => {
      cy.visit(path);
      cy.location('pathname').should('eq', '/login');
    });
  });

  it('після входу повертає на сторінку, яку відкривав гість', () => {
    cy.visit('/checkout');
    cy.location('pathname').should('eq', '/login');
    cy.loginUI(buyer.email, 'Buyer123');
    cy.location('pathname').should('eq', '/checkout');
  });

  it('покупець не може створювати оголошення', () => {
    cy.visitAs(buyer, '/create');
    cy.contains('h1', 'Недостатньо прав');
    cy.contains('«продавець»');
  });

  it('кабінет іншої ролі перенаправляє на власний', () => {
    cy.visitAs(buyer, '/profile/seller');
    cy.location('pathname').should('eq', '/profile/buyer');
    cy.contains('h1', 'Мої покупки');
  });
});
