import Button from './Button.jsx';

describe('Button', () => {
  it('показує текст і викликає onClick', () => {
    const onClick = cy.stub().as('onClick');
    cy.mountApp(<Button onClick={onClick}>Зберегти</Button>);
    cy.contains('button', 'Зберегти').click();
    cy.get('@onClick').should('have.been.calledOnce');
  });

  it('за замовчуванням має варіант outline', () => {
    cy.mountApp(<Button>OK</Button>);
    cy.contains('button', 'OK').invoke('attr', 'class').should('match', /outline/);
  });

  it('застосовує варіант і full', () => {
    cy.mountApp(
      <Button variant="green" full>
        OK
      </Button>
    );
    cy.contains('button', 'OK').invoke('attr', 'class').should('match', /green/).and('match', /full/);
  });

  it('передає атрибути на кнопку', () => {
    cy.mountApp(
      <Button disabled type="submit">
        Надіслати
      </Button>
    );
    cy.contains('button', 'Надіслати').should('be.disabled').and('have.attr', 'type', 'submit');
  });

  it('з пропсом to стає посиланням і веде на сторінку', () => {
    cy.mountApp(<Button to="/cart">До кошика</Button>);
    cy.contains('a', 'До кошика').should('have.attr', 'href', '/cart').click();
    cy.get('[data-cy=location]').should('have.text', '/cart');
  });
});
