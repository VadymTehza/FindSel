import Tabs from './Tabs.jsx';

const tabs = [
  { key: 'a', label: 'Активні', count: 2 },
  { key: 'b', label: 'Неактивні' },
];

describe('Tabs', () => {
  it('показує вкладки з лічильниками', () => {
    cy.mount(<Tabs tabs={tabs} active="a" onChange={() => {}} />);
    cy.get('[role=tab]').should('have.length', 2);
    cy.get('[role=tab]').eq(0).should('have.text', 'Активні (2)');
    cy.get('[role=tab]').eq(1).should('have.text', 'Неактивні');
  });

  it('позначає активну вкладку', () => {
    cy.mount(<Tabs tabs={tabs} active="b" onChange={() => {}} />);
    cy.get('[role=tab]').eq(1).should('have.attr', 'aria-selected', 'true');
    cy.get('[role=tab]').eq(0).should('have.attr', 'aria-selected', 'false');
  });

  it('викликає onChange з ключем вкладки', () => {
    const onChange = cy.stub().as('onChange');
    cy.mount(<Tabs tabs={tabs} active="a" onChange={onChange} />);
    cy.contains('[role=tab]', 'Неактивні').click();
    cy.get('@onChange').should('have.been.calledWith', 'b');
  });

  it('використовує підпис для доступності', () => {
    cy.mount(<Tabs tabs={tabs} active="a" onChange={() => {}} label="Статус" />);
    cy.get('[role=tablist]').should('have.attr', 'aria-label', 'Статус');
  });
});
