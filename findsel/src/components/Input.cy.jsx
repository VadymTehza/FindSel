import Input from './Input.jsx';

describe('Input', () => {
  it('показує підпис, якщо він заданий', () => {
    cy.mount(<Input label="Email" />);
    cy.contains('span', 'Email');
  });

  it('не показує підпис без label', () => {
    cy.mount(<Input placeholder="Пароль" />);
    cy.get('span').should('not.exist');
    cy.get('input').should('have.attr', 'placeholder', 'Пароль');
  });

  it('приймає введений текст', () => {
    cy.mount(<Input aria-label="Ім’я" />);
    cy.get('input').type('Іван').should('have.value', 'Іван');
  });

  it('передає тип і обробник змін', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<Input type="password" onChange={onChange} />);
    cy.get('input').should('have.attr', 'type', 'password').type('ab');
    cy.get('@onChange').should('have.been.calledTwice');
  });
});
