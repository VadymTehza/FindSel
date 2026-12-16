import { useState } from 'react';
import { useMutation, usePost, usePut } from './useMutation.js';

function Probe({ useHook, path = '/things', body = { a: 1 } }) {
  const { run, loading, error } = useHook();
  const [result, setResult] = useState('');
  return (
    <div>
      <button onClick={() => run(path, body).then((r) => setResult(JSON.stringify(r)), () => setResult('failed'))}>send</button>
      <p data-cy="loading">{String(loading)}</p>
      <p data-cy="error">{error ? error.message : ''}</p>
      <p data-cy="result">{result}</p>
    </div>
  );
}

describe('useMutation', () => {
  it('usePost відправляє POST із тілом і повертає відповідь', () => {
    cy.intercept('POST', '/api/v1/things', { statusCode: 201, body: { id: '1' } }).as('post');
    cy.mount(<Probe useHook={usePost} />);
    cy.contains('button', 'send').click();
    cy.wait('@post').its('request.body').should('deep.eq', { a: 1 });
    cy.get('[data-cy=result]').should('have.text', '{"id":"1"}');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('usePut відправляє PUT', () => {
    cy.intercept('PUT', '/api/v1/things', { body: { updated: true } }).as('put');
    cy.mount(<Probe useHook={usePut} />);
    cy.contains('button', 'send').click();
    cy.wait('@put');
    cy.get('[data-cy=result]').should('have.text', '{"updated":true}');
  });

  it('показує loading під час запиту', () => {
    cy.intercept('POST', '/api/v1/things', { body: {}, delay: 400 });
    cy.mount(<Probe useHook={usePost} />);
    cy.contains('button', 'send').click();
    cy.get('[data-cy=loading]').should('have.text', 'true');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('зберігає помилку й кидає її далі', () => {
    cy.intercept('POST', '/api/v1/things', { statusCode: 400, body: { message: 'Погані дані' } });
    cy.mount(<Probe useHook={usePost} />);
    cy.contains('button', 'send').click();
    cy.get('[data-cy=error]').should('have.text', 'Погані дані');
    cy.get('[data-cy=result]').should('have.text', 'failed');
  });

  it('useMutation приймає довільний метод', () => {
    cy.intercept('DELETE', '/api/v1/things', { body: { deleted: true } }).as('del');
    const useDelete = () => useMutation('DELETE');
    cy.mount(<Probe useHook={useDelete} />);
    cy.contains('button', 'send').click();
    cy.wait('@del');
    cy.get('[data-cy=result]').should('have.text', '{"deleted":true}');
  });
});
