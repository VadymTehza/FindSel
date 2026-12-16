import { useFetch } from './useFetch.js';

const onlyBig = (list) => list.filter((n) => n > 1);

function Probe({ path, options }) {
  const { data, loading, error, refetch } = useFetch(path, options);
  return (
    <div>
      <p data-cy="loading">{String(loading)}</p>
      <p data-cy="error">{error ? error.message : ''}</p>
      <pre data-cy="data">{JSON.stringify(data)}</pre>
      <button onClick={refetch}>refetch</button>
    </div>
  );
}

describe('useFetch', () => {
  it('завантажує дані й вимикає loading', () => {
    cy.intercept('GET', '/api/v1/ping', { body: { ok: true } });
    cy.mount(<Probe path="/ping" />);
    cy.get('[data-cy=data]').should('have.text', '{"ok":true}');
    cy.get('[data-cy=loading]').should('have.text', 'false');
    cy.get('[data-cy=error]').should('have.text', '');
  });

  it('спершу показує loading', () => {
    cy.intercept('GET', '/api/v1/slow', { body: { ok: true }, delay: 400 });
    cy.mount(<Probe path="/slow" />);
    cy.get('[data-cy=loading]').should('have.text', 'true');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('повертає помилку сервера', () => {
    cy.intercept('GET', '/api/v1/boom', { statusCode: 500, body: 'Boom' });
    cy.mount(<Probe path="/boom" />);
    cy.get('[data-cy=error]').should('have.text', 'Boom');
    cy.get('[data-cy=data]').should('have.text', 'null');
  });

  it('без шляху запит не виконується', () => {
    cy.intercept('GET', '/api/v1/**', { body: {} }).as('any');
    cy.mount(<Probe path={null} />);
    cy.get('[data-cy=loading]').should('have.text', 'false');
    cy.get('@any.all').should('have.length', 0);
  });

  it('з опцією list 404 дає порожній список', () => {
    cy.intercept('GET', '/api/v1/list', { statusCode: 404, body: 'Not found' });
    cy.mount(<Probe path="/list" options={{ list: true }} />);
    cy.get('[data-cy=data]').should('have.text', '[]');
    cy.get('[data-cy=error]').should('have.text', '');
  });

  it('без опції list 404 — це помилка', () => {
    cy.intercept('GET', '/api/v1/list', { statusCode: 404, body: 'Not found' });
    cy.mount(<Probe path="/list" />);
    cy.get('[data-cy=error]').should('have.text', 'Not found');
  });

  it('застосовує select до відповіді', () => {
    cy.intercept('GET', '/api/v1/nums', { body: [1, 2, 3] });
    cy.mount(<Probe path="/nums" options={{ select: onlyBig }} />);
    cy.get('[data-cy=data]').should('have.text', '[2,3]');
  });

  it('refetch повторює запит', () => {
    let n = 0;
    cy.intercept('GET', '/api/v1/count', (req) => req.reply({ body: { n: ++n } }));
    cy.mount(<Probe path="/count" />);
    cy.get('[data-cy=data]').should('have.text', '{"n":1}');
    cy.contains('button', 'refetch').click();
    cy.get('[data-cy=data]').should('have.text', '{"n":2}');
  });

  it('з interval тихо оновлює дані без loading', () => {
    cy.intercept('GET', '/api/v1/poll', { body: { ok: true } }).as('poll');
    cy.mount(<Probe path="/poll" options={{ interval: 300 }} />);
    cy.get('[data-cy=data]').should('have.text', '{"ok":true}');
    cy.get('@poll.all', { timeout: 6000 }).should('have.length.at.least', 3);
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });
});
