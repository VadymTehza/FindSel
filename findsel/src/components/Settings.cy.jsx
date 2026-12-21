import { buyer, seller } from '../../cypress/support/data.js';
import { stubPutUser, stubUsers } from '../../cypress/support/api.js';
import Settings from './Settings.jsx';

const tab = (name) => cy.contains('[role=tab]', name).click();
const input = (label) => cy.contains('label', label).find('input');
const edit = (index) => cy.get('button:contains("Змінити")').eq(index).click();

describe('Settings: особисті дані', () => {
  beforeEach(() => {
    stubPutUser('1');
    cy.mountApp(<Settings />, { user: seller });
    cy.contains('strong', 'Андрій');
  });

  it('показує контактні дані та вкладки', () => {
    cy.contains('h1', 'Налаштування аккаунта');
    ['Особисті дані', 'Безпека та пароль', 'Платіжні картки', 'Сповіщення'].forEach((name) => cy.contains('[role=tab]', name));
    cy.contains('strong', '+380 50 123 45 67');
    cy.contains('strong', 'seller@findsel.test');
  });

  it('змінює ім’я', () => {
    edit(0);
    cy.get('input').clear().type('Іван');
    cy.contains('button', 'Зберегти').click();
    cy.wait('@put-user-1').its('request.body.name').should('eq', 'Іван');
    cy.contains('strong', 'Іван');
    cy.contains('Збережено');
  });

  it('скасовує редагування', () => {
    edit(0);
    cy.contains('button', 'Скасувати').click();
    cy.contains('strong', 'Андрій');
    cy.get('input').should('not.exist');
  });

  it('показує помилку для надто короткого імені', () => {
    edit(0);
    cy.get('input').clear().type('І');
    cy.contains('button', 'Зберегти').click();
    cy.get('[role=alert]').should('contain', 'щонайменше 2 символи');
  });

  it('показує помилку для некоректного телефону', () => {
    edit(1);
    cy.get('input').clear().type('abc');
    cy.contains('button', 'Зберегти').click();
    cy.get('[role=alert]').should('contain', 'коректний номер');
  });

  it('змінює email', () => {
    stubUsers([]);
    edit(2);
    cy.get('input').clear().type('new@mail.io');
    cy.contains('button', 'Зберегти').click();
    cy.wait('@put-user-1').its('request.body.email').should('eq', 'new@mail.io');
    cy.contains('strong', 'new@mail.io');
  });

  it('не дозволяє email іншого користувача', () => {
    stubUsers([buyer]);
    edit(2);
    cy.get('input').clear().type('buyer@findsel.test');
    cy.contains('button', 'Зберегти').click();
    cy.get('[role=alert]').should('contain', 'уже використовується');
  });
});

describe('Settings: безпека та пароль', () => {
  beforeEach(() => {
    stubPutUser('1');
    cy.mountApp(<Settings />, { user: seller });
    cy.contains('strong', 'Андрій');
    tab('Безпека та пароль');
  });

  it('показує та вимикає двофакторну автентифікацію', () => {
    cy.contains('strong', 'Увімкнено');
    cy.get('[role=switch][aria-label="Двофакторна автентифікація"]').should('have.attr', 'aria-checked', 'true').click();
    cy.wait('@put-user-1').its('request.body.twoFA').should('eq', false);
    cy.contains('strong', 'Вимкнено');
  });

  it('перевіряє поля форми пароля', () => {
    cy.contains('button', 'Змінити пароль').click();
    cy.contains('Введіть поточний пароль');
    input('Поточний пароль').type('Seller123');
    cy.contains('button', 'Змінити пароль').click();
    cy.contains('Новий пароль: мінімум 8 символів');
    input('Новий пароль').type('NewPass123');
    cy.contains('button', 'Змінити пароль').click();
    cy.contains('Паролі не збігаються');
  });

  it('не приймає неправильний поточний пароль', () => {
    input('Поточний пароль').type('WrongPass1');
    input('Новий пароль').type('NewPass123');
    input('Повторіть новий пароль').type('NewPass123');
    cy.contains('button', 'Змінити пароль').click();
    cy.get('[role=alert]').should('contain', 'Поточний пароль введено невірно');
  });

  it('змінює пароль', () => {
    input('Поточний пароль').type('Seller123');
    input('Новий пароль').type('NewPass123');
    input('Повторіть новий пароль').type('NewPass123');
    cy.contains('button', 'Змінити пароль').click();
    cy.wait('@put-user-1').its('request.body.passwordHash').should('match', /^[0-9a-f]{64}$/);
    cy.contains('Пароль змінено');
    input('Поточний пароль').should('have.value', '');
  });

  it('показує й ховає паролі', () => {
    input('Поточний пароль').should('have.attr', 'type', 'password');
    cy.contains('label', 'Показати паролі').find('input').check();
    input('Поточний пароль').should('have.attr', 'type', 'text');
  });
});

describe('Settings: картки та сповіщення', () => {
  beforeEach(() => {
    cy.mountApp(<Settings />, { user: seller });
    cy.contains('strong', 'Андрій');
  });

  it('показує збережену картку й дозволяє її видалити', () => {
    tab('Платіжні картки');
    cy.contains('Visa •••• 4417');
    cy.contains('button', 'Видалити').click();
    cy.contains('Карток поки немає.');
  });

  it('перевіряє дані нової картки', () => {
    tab('Платіжні картки');
    cy.contains('button', 'Додати картку').click();
    cy.contains('Номер картки має містити 16 цифр');
    cy.get('input[placeholder="0000 0000 0000 0000"]').type('5555 5555 5555 4444');
    cy.contains('button', 'Додати картку').click();
    cy.contains('Термін дії вкажіть у форматі ММ/РР');
  });

  it('додає нову картку й зберігає лише останні 4 цифри', () => {
    tab('Платіжні картки');
    cy.get('input[placeholder="0000 0000 0000 0000"]').type('5555 5555 5555 4444');
    cy.get('input[placeholder="ММ/РР"]').type('12/30');
    cy.contains('button', 'Додати картку').click();
    cy.contains('Mastercard •••• 4444');
    cy.contains('Діє до 12/30');
    cy.contains('5555 5555').should('not.exist');
  });

  it('керує сповіщеннями', () => {
    tab('Сповіщення');
    cy.get('[role=switch]').should('have.length', 4);
    cy.get('[role=switch][aria-label="Знижки та акції"]').should('have.attr', 'aria-checked', 'false').click().should('have.attr', 'aria-checked', 'true');
    cy.get('[role=switch][aria-label="Розсилка на email"]').click().should('have.attr', 'aria-checked', 'false');
  });
});
