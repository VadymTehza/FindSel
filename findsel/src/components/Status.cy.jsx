import Status from './Status.jsx';

describe('Status', () => {
  it('показує завантаження', () => {
    cy.mountApp(
      <Status loading>
        <p>вміст</p>
      </Status>
    );
    cy.get('[role=status]').should('contain', 'Завантаження');
    cy.contains('вміст').should('not.exist');
  });

  it('показує помилку й кнопку повтору', () => {
    const onRetry = cy.stub().as('onRetry');
    cy.mountApp(
      <Status error={new Error('Щось зламалось')} onRetry={onRetry}>
        <p>вміст</p>
      </Status>
    );
    cy.get('[role=alert]').should('contain', 'Щось зламалось');
    cy.contains('button', 'Спробувати ще раз').click();
    cy.get('@onRetry').should('have.been.calledOnce');
  });

  it('без onRetry кнопки немає', () => {
    cy.mountApp(<Status error={new Error('Помилка')} />);
    cy.get('button').should('not.exist');
  });

  it('показує вміст, коли все гаразд', () => {
    cy.mountApp(
      <Status>
        <p>вміст</p>
      </Status>
    );
    cy.contains('p', 'вміст');
    cy.get('[role=status]').should('not.exist');
  });
});
