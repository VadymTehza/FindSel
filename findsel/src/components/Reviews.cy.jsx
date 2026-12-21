import { buyer, productRec } from '../../cypress/support/data.js';
import { stubItem, stubPutItem } from '../../cypress/support/api.js';
import Reviews from './Reviews.jsx';

const area = () => cy.get('textarea[aria-label="Текст відгуку"]');

describe('Reviews', () => {
  it('показує відгуки й середню оцінку', () => {
    stubItem(productRec(5));
    cy.mountApp(<Reviews productId="5" />);
    cy.contains('strong', '★ 4.5');
    cy.contains('2 відгуків');
    cy.contains('Ірина М.');
    cy.contains('Все як в описі');
    cy.get('[aria-label="Оцінка 5 з 5"]').should('exist');
  });

  it('без відгуків показує прочерк', () => {
    stubItem(productRec(5, { reviewList: [], reviews: 0 }));
    cy.mountApp(<Reviews productId="5" />);
    cy.contains('strong', '★ —');
    cy.contains('0 відгуків');
  });

  it('гостю пропонує увійти', () => {
    stubItem(productRec(5));
    cy.mountApp(<Reviews productId="5" />);
    cy.contains('a', 'Увійдіть').should('have.attr', 'href', '/login');
    cy.contains('Залишити відгук').should('not.exist');
  });

  it('показує помилку завантаження', () => {
    cy.intercept('GET', '/api/v1/items/5', { statusCode: 500, body: 'Збій' });
    cy.mountApp(<Reviews productId="5" />);
    cy.get('[role=alert]').should('contain', 'Збій');
    cy.contains('button', 'Спробувати ще раз');
  });

  it('перевіряє оцінку й текст відгуку', () => {
    stubItem(productRec(5));
    cy.mountApp(<Reviews productId="5" />, { user: buyer });
    cy.contains('button', 'Надіслати відгук').click();
    cy.contains('Оберіть оцінку від 1 до 5');
    cy.get('[aria-label="3 з 5"]').click().should('have.attr', 'aria-checked', 'true');
    cy.contains('button', 'Надіслати відгук').click();
    cy.contains('Напишіть кілька слів про товар');
  });

  it('відправляє новий відгук', () => {
    stubItem(productRec(5));
    stubPutItem(5);
    cy.mountApp(<Reviews productId="5" />, { user: buyer });
    cy.get('[aria-label="4 з 5"]').click();
    area().type('Дуже задоволена покупкою');
    cy.contains('button', 'Надіслати відгук').click();
    cy.wait('@put-5').its('request.body.data').should((data) => {
      expect(data.reviewList[0]).to.include({ author: 'Олена', stars: 4, text: 'Дуже задоволена покупкою' });
      expect(data.reviews).to.eq(3);
    });
    area().should('have.value', '');
  });

  it('показує помилку, якщо відгук не збережено', () => {
    stubItem(productRec(5));
    cy.intercept('PUT', '/api/v1/items/5', { statusCode: 500, body: 'Не вдалося зберегти' });
    cy.mountApp(<Reviews productId="5" />, { user: buyer });
    cy.get('[aria-label="5 з 5"]').click();
    area().type('Чудовий товар, раджу');
    cy.contains('button', 'Надіслати відгук').click();
    cy.get('[role=alert]').should('contain', 'Не вдалося зберегти');
  });
});
