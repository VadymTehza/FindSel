import { buyer } from '../support/data.js';

const addToCart = (title) => cy.contains('article', title).contains('button', 'У кошик').click();

describe('E2E: покупка товару від кошика до замовлення', () => {
  it('додає товари в кошик і показує лічильник', () => {
    cy.visit('/');
    addToCart('Велосипед');
    addToCart('Куртка шкіряна');
    cy.get('a[aria-label="Кошик, товарів: 2"]').should('exist');
    cy.contains('article', 'Велосипед').contains('a', 'В кошику ✓');
  });

  it('кошик зберігається після оновлення сторінки', () => {
    cy.visit('/');
    addToCart('Велосипед');
    cy.reload();
    cy.get('a[aria-label="Кошик, товарів: 1"]').should('exist');
  });

  it('керує кількістю, промокодом і видаленням', () => {
    cy.visit('/');
    addToCart('Велосипед');
    addToCart('Куртка шкіряна');
    cy.get('a[aria-label="Кошик, товарів: 2"]').click();
    cy.contains('h1', 'Кошик(2)');
    cy.contains('strong', '795грн'); // 450 + 200 + 95 + 50

    cy.contains('article', 'Куртка шкіряна').find('[aria-label="Збільшити кількість"]').click();
    cy.contains('h1', 'Кошик(3)');
    cy.contains('strong', '995грн');

    cy.get('input[aria-label="Промокод"]').type('WRONG');
    cy.contains('button', 'Застосувати').click();
    cy.contains('Такого промокоду не існує');
    cy.get('input[aria-label="Промокод"]').clear().type('FIND50');
    cy.contains('button', 'Застосувати').click();
    cy.contains('Промокод застосовано');
    cy.contains('strong', '945грн');

    cy.get('[aria-label="Видалити Велосипед"]').click();
    cy.contains('h1', 'Кошик(2)');
    cy.contains('strong', '495грн'); // 400 + 95 + 50 − 50
    cy.contains('Велосипед').should('not.exist');
  });

  it('очищає кошик', () => {
    cy.visit('/');
    addToCart('Диван сірий');
    cy.get('a[aria-label^="Кошик"]').click();
    cy.contains('button', 'Очистити кошик').click();
    cy.contains('Кошик порожній');
  });

  it('«Купити з доставкою» додає товар і відкриває кошик', () => {
    cy.visit('/product/3');
    cy.contains('button', 'Купити з доставкою').click();
    cy.location('pathname').should('eq', '/cart');
    cy.contains('h2 a', 'Куртка шкіряна');
  });

  it('оформлення замовлення вимагає вхід, а потім створює замовлення', () => {
    cy.visit('/');
    addToCart('Велосипед');
    addToCart('Куртка шкіряна');
    cy.get('a[aria-label="Кошик, товарів: 2"]').click();
    cy.contains('article', 'Куртка шкіряна').find('[aria-label="Збільшити кількість"]').click();
    cy.get('input[aria-label="Промокод"]').type('FIND50');
    cy.contains('button', 'Застосувати').click();
    cy.get('[aria-label="Видалити Велосипед"]').click();

    cy.contains('button', 'Перейти до оформлення').click();
    cy.location('pathname').should('eq', '/login');
    cy.loginUI(buyer.email, 'Buyer123');
    cy.location('pathname').should('eq', '/checkout');

    cy.contains('Олена');
    cy.contains('strong', '495грн');
    cy.contains('button', 'Оформити замовлення').click();
    cy.get('[role=alert]').should('contain', 'Вкажіть місто та відділення доставки');

    cy.contains('label', 'Місто').find('input').type('Київ');
    cy.contains('label', 'Відділення').find('input').type('№ 5');
    cy.get('input[name=p][value=card]').check();
    cy.get('textarea').type('Подзвоніть перед доставкою');
    cy.contains('button', 'Оформити замовлення').click();

    cy.contains('h1', /Замовлення №\d+ оформлено/);
    cy.contains('Сума до оплати: 495грн');

    cy.contains('a', 'Мої покупки').click();
    cy.location('pathname').should('eq', '/profile/buyer');
    cy.contains('article', 'Куртка шкіряна × 2').should('contain', 'Разом: 495грн').and('contain', 'Київ, відділення № 5');
    cy.get('a[aria-label="Кошик, товарів: 0"]').should('exist');

    cy.get('@db').then((db) => {
      const order = db.items.find((i) => i.type === 'order');
      expect(order.data.userId).to.eq('2');
      expect(order.data.total).to.eq(495);
      expect(order.data.payment).to.eq('card');
      expect(order.data.comment).to.eq('Подзвоніть перед доставкою');
      expect(order.data.items).to.have.length(1);
    });
  });

  it('порожній кошик не дозволяє оформити замовлення', () => {
    cy.visitAs(buyer, '/checkout');
    cy.contains('h1', 'Кошик порожній');
    cy.contains('a', 'До каталогу').click();
    cy.location('pathname').should('eq', '/');
  });
});
