import CatalogDrawer from './CatalogDrawer.jsx';

const none = { category: null, sub: null };

describe('CatalogDrawer', () => {
  it('відкривається як модальна панель зі списком категорій', () => {
    cy.mount(<CatalogDrawer active={none} onSelect={() => {}} onClose={() => {}} />);
    cy.get('dialog').should('have.attr', 'open');
    cy.contains('h2', 'Каталог');
    ['Електроніка', 'Транспорт', 'Одяг і взуття', 'Нерухомість', 'Дім і сад'].forEach((name) => {
      cy.contains('button', name);
    });
  });

  it('розгортає категорію й показує підкатегорії', () => {
    cy.mount(<CatalogDrawer active={none} onSelect={() => {}} onClose={() => {}} />);
    cy.contains('button', 'Ноутбуки').should('not.exist');
    cy.contains('button', 'Електроніка').should('have.attr', 'aria-expanded', 'false').click();
    cy.contains('button', 'Електроніка').should('have.attr', 'aria-expanded', 'true');
    cy.contains('button', 'Ноутбуки');
    cy.contains('button', 'Смартфони');
    cy.contains('button', 'Електроніка').click();
    cy.contains('button', 'Ноутбуки').should('not.exist');
  });

  it('відкриває категорію, яка зараз вибрана', () => {
    cy.mount(<CatalogDrawer active={{ category: 'transport', sub: 'Велосипеди' }} onSelect={() => {}} onClose={() => {}} />);
    cy.contains('button', 'Велосипеди');
    cy.contains('button', 'Транспорт').should('have.attr', 'aria-expanded', 'true');
  });

  it('обирає підкатегорію', () => {
    const onSelect = cy.stub().as('onSelect');
    cy.mount(<CatalogDrawer active={none} onSelect={onSelect} onClose={() => {}} />);
    cy.contains('button', 'Електроніка').click();
    cy.contains('button', 'Ноутбуки').click();
    cy.get('@onSelect').should('have.been.calledWith', { category: 'electronics', sub: 'Ноутбуки' });
  });

  it('обирає всю категорію', () => {
    const onSelect = cy.stub().as('onSelect');
    cy.mount(<CatalogDrawer active={none} onSelect={onSelect} onClose={() => {}} />);
    cy.contains('button', 'Транспорт').click();
    cy.contains('button', 'Усе в «Транспорт»').click();
    cy.get('@onSelect').should('have.been.calledWith', { category: 'transport', sub: null });
  });

  it('скидає фільтр кнопкою «Усі оголошення»', () => {
    const onSelect = cy.stub().as('onSelect');
    cy.mount(<CatalogDrawer active={{ category: 'home', sub: null }} onSelect={onSelect} onClose={() => {}} />);
    cy.contains('button', 'Усі оголошення').click();
    cy.get('@onSelect').should('have.been.calledWith', { category: null, sub: null });
  });

  it('закривається кнопкою й кліком по затемненню', () => {
    const onClose = cy.stub().as('onClose');
    cy.mount(<CatalogDrawer active={none} onSelect={() => {}} onClose={onClose} />);
    cy.get('[aria-label="Закрити каталог"]').click();
    cy.get('dialog').then(($dialog) => $dialog[0].click());
    cy.get('@onClose').should('have.been.calledTwice');
  });
});
