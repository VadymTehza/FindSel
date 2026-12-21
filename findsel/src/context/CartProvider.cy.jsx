import { cartItem, cartWith } from '../../cypress/support/data.js';
import { useCart } from './useCart.js';

const product = { id: '7', title: 'Диван', price: 500, image: 'x' };

function Probe() {
  const { lines, count, subtotal, promo, isInCart, add, setQty, remove, clear, applyPromo, removePromo } = useCart();
  return (
    <div>
      <p data-cy="count">{count}</p>
      <p data-cy="subtotal">{subtotal}</p>
      <p data-cy="promo">{String(promo)}</p>
      <p data-cy="lines">{lines.map((l) => `${l.id}x${l.qty}`).join(',')}</p>
      <p data-cy="in-cart">{String(isInCart('7'))}</p>
      <button onClick={() => add(product)}>add</button>
      <button onClick={() => setQty('7', 3)}>qty3</button>
      <button onClick={() => setQty('7', 99)}>qty99</button>
      <button onClick={() => setQty('7', -5)}>qtyMinus</button>
      <button onClick={() => remove('7')}>remove</button>
      <button onClick={clear}>clear</button>
      <button onClick={() => document.body.setAttribute('data-ok', String(applyPromo(' find50 ')))}>promo-ok</button>
      <button onClick={() => document.body.setAttribute('data-ok', String(applyPromo('nope')))}>promo-bad</button>
      <button onClick={removePromo}>promo-off</button>
    </div>
  );
}

describe('CartProvider / useCart', () => {
  it('починається з порожнього кошика', () => {
    cy.mountApp(<Probe />);
    cy.get('[data-cy=count]').should('have.text', '0');
    cy.get('[data-cy=subtotal]').should('have.text', '0');
    cy.get('[data-cy=in-cart]').should('have.text', 'false');
  });

  it('додає товар один раз', () => {
    cy.mountApp(<Probe />);
    cy.contains('button', 'add').click().click();
    cy.get('[data-cy=lines]').should('have.text', '7x1');
    cy.get('[data-cy=subtotal]').should('have.text', '500');
    cy.get('[data-cy=in-cart]').should('have.text', 'true');
  });

  it('змінює кількість у межах 1…10', () => {
    cy.mountApp(<Probe />);
    cy.contains('button', 'add').click();
    cy.contains('button', 'qty3').click();
    cy.get('[data-cy=count]').should('have.text', '3');
    cy.get('[data-cy=subtotal]').should('have.text', '1500');
    cy.contains('button', 'qty99').click();
    cy.get('[data-cy=count]').should('have.text', '10');
    cy.contains('button', 'qtyMinus').click();
    cy.get('[data-cy=count]').should('have.text', '1');
  });

  it('видаляє товар і очищає кошик', () => {
    cy.mountApp(<Probe />, { cart: cartWith([cartItem({ id: '7' }), cartItem({ id: '8' })]) });
    cy.get('[data-cy=lines]').should('have.text', '7x2,8x2');
    cy.contains('button', 'remove').click();
    cy.get('[data-cy=lines]').should('have.text', '8x2');
    cy.contains('button', 'clear').click();
    cy.get('[data-cy=count]').should('have.text', '0');
  });

  it('застосовує й прибирає промокод', () => {
    cy.mountApp(<Probe />);
    cy.contains('button', 'promo-bad').click();
    cy.get('body').should('have.attr', 'data-ok', 'false');
    cy.get('[data-cy=promo]').should('have.text', 'false');
    cy.contains('button', 'promo-ok').click();
    cy.get('body').should('have.attr', 'data-ok', 'true');
    cy.get('[data-cy=promo]').should('have.text', 'true');
    cy.contains('button', 'promo-off').click();
    cy.get('[data-cy=promo]').should('have.text', 'false');
  });

  it('clear скидає і промокод', () => {
    cy.mountApp(<Probe />, { cart: cartWith([cartItem({ id: '7' })], true) });
    cy.get('[data-cy=promo]').should('have.text', 'true');
    cy.contains('button', 'clear').click();
    cy.get('[data-cy=promo]').should('have.text', 'false');
  });

  it('зберігає кошик у localStorage й відновлює його', () => {
    cy.mountApp(<Probe />);
    cy.contains('button', 'add').click();
    cy.window().should((win) => {
      expect(JSON.parse(win.localStorage.getItem('findsel:cart')).items[0]).to.include({ id: '7', qty: 1 });
    });
  });

  it('ігнорує пошкоджені дані в localStorage', () => {
    cy.mountApp(<Probe />, { cart: '{broken' });
    cy.get('[data-cy=count]').should('have.text', '0');
  });
});
