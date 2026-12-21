import MainLayout from './MainLayout.jsx';

const routes = [
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <p>Головна сторінка</p> },
      { path: 'about', element: <p>Про нас</p> },
    ],
  },
];

describe('MainLayout', () => {
  it('показує шапку та вміст маршруту', () => {
    cy.mountRouter(routes, { route: '/about' });
    cy.contains('a', 'FindSel');
    cy.contains('a', 'Увійти');
    cy.contains('Про нас');
  });

  it('шапка лишається при переході між сторінками', () => {
    cy.mountRouter(routes, { route: '/about' });
    cy.contains('Про нас');
    cy.contains('a', 'FindSel').click();
    cy.contains('Головна сторінка');
    cy.contains('Про нас').should('not.exist');
    cy.contains('a', 'FindSel');
  });
});
