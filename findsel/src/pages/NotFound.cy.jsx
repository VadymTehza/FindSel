import NotFound from './NotFound.jsx';

describe('NotFound', () => {
  it('показує повідомлення про помилку 404', () => {
    cy.mountApp(<NotFound />);
    cy.contains('404');
    cy.contains('h1', 'Сторінку не знайдено');
    cy.contains('Можливо, адресу введено з помилкою');
  });

  it('веде на головну', () => {
    cy.mountApp(<NotFound />, { route: '/abc' });
    cy.contains('a', 'На головну').should('have.attr', 'href', '/').click();
    cy.get('[data-cy=location]').should('have.text', '/');
  });
});
