import ListingItem from './ListingItem.jsx';

describe('ListingItem', () => {
  it('показує фото, назву, ціну, вміст і дії', () => {
    cy.mount(
      <ListingItem
        image="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
        title="Ноутбук"
        price="300грн"
        actions={<button>Дія</button>}
      >
        <span>Додатково</span>
      </ListingItem>
    );
    cy.get('img').should('have.attr', 'alt', 'Ноутбук');
    cy.contains('h3', 'Ноутбук');
    cy.contains('300грн');
    cy.contains('Додатково');
    cy.contains('button', 'Дія');
  });
});
