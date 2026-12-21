import { cartItem, cartWith } from '../../cypress/support/data.js';
import ProductCard from './ProductCard.jsx';
import { PIXEL } from '../../cypress/support/data.js';

const product = { id: '7', title: 'Ноутбук Тест', price: 300, image: PIXEL };

describe('ProductCard', () => {
  it('показує назву, ціну й фото', () => {
    cy.mountApp(<ProductCard product={product} />);
    cy.contains('h3', 'Ноутбук Тест');
    cy.contains('300грн');
    cy.get('img').should('have.attr', 'alt', 'Ноутбук Тест');
  });

  it('веде на сторінку товару', () => {
    cy.mountApp(<ProductCard product={product} />);
    cy.get('a[href="/product/7"]').first().click();
    cy.get('[data-cy=location]').should('have.text', '/product/7');
  });

  it('додає товар у кошик', () => {
    cy.mountApp(<ProductCard product={product} />);
    cy.contains('button', 'У кошик').click();
    cy.contains('a', 'В кошику ✓').should('have.attr', 'href', '/cart');
    cy.window().should((win) => {
      const cart = JSON.parse(win.localStorage.getItem('findsel:cart'));
      expect(cart.items).to.have.length(1);
      expect(cart.items[0]).to.include({ id: '7', qty: 1, price: 300 });
    });
  });

  it('якщо товар уже в кошику, показує посилання на кошик', () => {
    cy.mountApp(<ProductCard product={product} />, { cart: cartWith([cartItem({ id: '7' })]) });
    cy.contains('a', 'В кошику ✓');
    cy.contains('button', 'У кошик').should('not.exist');
  });

  it('підставляє запасне фото, якщо зображення не завантажилось', () => {
    cy.mountApp(<ProductCard product={product} />);
    cy.get('img').then(($img) => $img[0].dispatchEvent(new Event('error')));
    cy.get('img').should('have.attr', 'src').and('include', 'picsum.photos');
  });

  it('має кнопку «в обране»', () => {
    cy.mountApp(<ProductCard product={product} />);
    cy.get('button[aria-label="Додати в обране"]').should('exist');
  });
});
