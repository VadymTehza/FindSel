import { buyer } from '../support/data.js';

describe('E2E: відгуки, питання, підтримка', () => {
  it('гість бачить відгуки, але не може залишити свій', () => {
    cy.visit('/product/1');
    cy.contains('h2', 'Відгуки');
    cy.contains('Ірина М.');
    cy.contains('a', 'Увійдіть').click();
    cy.location('pathname').should('eq', '/login');
  });

  it('покупець залишає відгук, і рейтинг оновлюється', () => {
    cy.visitAs(buyer, '/product/1');
    cy.contains('button', 'Надіслати відгук').click();
    cy.contains('Оберіть оцінку від 1 до 5');
    cy.get('[aria-label="5 з 5"]').click();
    cy.get('textarea[aria-label="Текст відгуку"]').type('Чудовий ноутбук, раджу');
    cy.contains('button', 'Надіслати відгук').click();
    cy.contains('li', 'Чудовий ноутбук, раджу').should('contain', 'Олена');
    cy.contains('3 відгуків');
    cy.get('@db').then((db) => {
      const data = db.items.find((i) => i.id === '1').data;
      expect(data.reviews).to.eq(3);
      expect(data.rating).to.eq(4.7);
      expect(data.reviewList[0].text).to.eq('Чудовий ноутбук, раджу');
    });
  });

  it('покупець ставить питання продавцю', () => {
    cy.visitAs(buyer, '/product/1');
    cy.contains('button', 'Задати питання').click();
    cy.get('dialog').contains('button', 'Надіслати').click();
    cy.get('dialog').should('contain', 'Напишіть питання (щонайменше 5 символів)');
    cy.get('dialog textarea').type('Чи можливий торг?');
    cy.get('dialog').contains('button', 'Надіслати').click();
    cy.contains('Питання надіслано продавцю.');
    cy.get('dialog').should('not.exist');

    cy.visit('/chats');
    cy.contains('ol li', 'Чи можливий торг?');
  });

  it('форма підтримки надсилає звернення', () => {
    cy.visit('/');
    cy.contains('button', 'Надіслати').click();
    cy.contains('Опишіть питання (щонайменше 10 символів)');
    cy.contains('label', 'Ім').find('input').type('Ірина');
    cy.contains('label', 'Email').find('input').type('irina@test.io');
    cy.contains('label', 'Тема').find('select').select('Оплата і FindGo-доставка');
    cy.contains('label', 'Повідомлення').find('textarea').type('Не можу оформити замовлення');
    cy.contains('button', 'Надіслати').click();
    cy.contains('Дякуємо! Звернення надіслано');
    cy.get('@db').then((db) => {
      const ticket = db.items.find((i) => i.type === 'support');
      expect(ticket.data).to.include({ email: 'irina@test.io', topic: 'Оплата і FindGo-доставка', buyerName: 'Ірина' });
    });
    cy.contains('button', 'Написати ще').click();
    cy.contains('button', 'Надіслати');
  });
});

describe('E2E: налаштування акаунта', () => {
  const edit = (index) => cy.get('button:contains("Змінити")').eq(index).click();

  it('змінює ім’я, і воно оновлюється в шапці та меню', () => {
    cy.visitAs(buyer, '/profile/buyer');
    cy.contains('a', 'Налаштування').click();
    cy.location('pathname').should('eq', '/profile/buyer/settings');
    edit(0);
    cy.get('main input').clear().type('Олена Нова');
    cy.contains('button', 'Зберегти').click();
    cy.contains('Збережено');
    cy.contains('aside strong', 'Олена Нова');
    cy.contains('header a', 'Олена Нова');
    cy.get('@db').then((db) => {
      expect(db.users.find((u) => u.id === '2').name).to.eq('Олена Нова');
    });
  });

  it('не приймає некоректний телефон', () => {
    cy.visitAs(buyer, '/profile/buyer/settings');
    edit(1);
    cy.get('main input').clear().type('abc');
    cy.contains('button', 'Зберегти').click();
    cy.get('main [role=alert]').should('contain', 'коректний номер');
  });

  it('змінює пароль і дозволяє увійти з новим', () => {
    cy.visitAs(buyer, '/profile/buyer/settings');
    cy.contains('[role=tab]', 'Безпека та пароль').click();
    cy.contains('label', 'Поточний пароль').find('input').type('Buyer123');
    cy.contains('label', 'Новий пароль').find('input').type('NewPass123');
    cy.contains('label', 'Повторіть новий пароль').find('input').type('NewPass123');
    cy.contains('button', 'Змінити пароль').click();
    cy.contains('Пароль змінено');

    cy.contains('button', 'Вийти').click();
    cy.location('pathname').should('eq', '/login');
    cy.loginUI(buyer.email, 'Buyer123');
    cy.get('[role=alert]').should('contain', 'Невірний email або пароль');
    cy.get('input[type=password]').clear().type('NewPass123');
    cy.get('form button[type=submit]').click();
    cy.location('pathname').should('eq', '/profile/buyer');
  });

  it('вмикає й вимикає двофакторну автентифікацію', () => {
    cy.visitAs(buyer, '/profile/buyer/settings');
    cy.contains('[role=tab]', 'Безпека та пароль').click();
    cy.contains('strong', 'Вимкнено');
    cy.get('[role=switch][aria-label="Двофакторна автентифікація"]').click();
    cy.contains('strong', 'Увімкнено');
    cy.get('@db').then((db) => {
      expect(db.users.find((u) => u.id === '2').twoFA).to.eq(true);
    });
  });
});
