import Modal from './Modal.jsx';

describe('Modal', () => {
  it('відкривається як модальне вікно із заголовком', () => {
    cy.mount(
      <Modal title="Заголовок" onClose={() => {}}>
        <p>Вміст</p>
      </Modal>
    );
    cy.get('dialog').should('have.attr', 'open');
    cy.contains('h2', 'Заголовок');
    cy.contains('Вміст');
  });

  it('закривається кнопкою ×', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(
      <Modal title="Заголовок" onClose={onClose}>
        <p>Вміст</p>
      </Modal>
    );
    cy.get('[aria-label="Закрити"]').click();
    cy.get('@onClose').should('have.been.calledOnce');
  });

  it('закривається кліком по затемненню', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(
      <Modal title="Заголовок" onClose={onClose}>
        <p>Вміст</p>
      </Modal>
    );
    cy.get('dialog').then(($dialog) => $dialog[0].click());
    cy.get('@onClose').should('have.been.calledOnce');
  });

  it('не закривається кліком усередині', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(
      <Modal title="Заголовок" onClose={onClose}>
        <p>Вміст</p>
      </Modal>
    );
    cy.contains('Вміст').click();
    cy.get('@onClose').should('not.have.been.called');
  });
});
