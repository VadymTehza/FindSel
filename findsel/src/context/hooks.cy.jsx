import { useAuth } from './useAuth.js';
import { useCart } from './useCart.js';
import { useFavorites } from './useFavorites.js';

// Хуки контекстів без провайдера мають кидати зрозумілу помилку
const expectError = (message) =>
  cy.on('uncaught:exception', (err) => {
    expect(err.message).to.include(message);
    return false;
  });

function UseAuth() {
  useAuth();
  return null;
}
function UseCart() {
  useCart();
  return null;
}
function UseFavorites() {
  useFavorites();
  return null;
}

describe('хуки контекстів без провайдера', () => {
  it('useAuth', () => {
    expectError('useAuth must be used inside AuthProvider');
    cy.mount(<UseAuth />);
  });

  it('useCart', () => {
    expectError('useCart must be used inside CartProvider');
    cy.mount(<UseCart />);
  });

  it('useFavorites', () => {
    expectError('useFavorites must be used inside FavoritesProvider');
    cy.mount(<UseFavorites />);
  });
});
