import { useState } from 'react';
import { useAction } from './useAction.js';

function Probe({ fn }) {
  const { run, loading, error } = useAction(fn);
  const [result, setResult] = useState('');
  return (
    <div>
      <button onClick={() => run('вхід').then(setResult, () => setResult('failed'))}>go</button>
      <p data-cy="loading">{String(loading)}</p>
      <p data-cy="error">{error ? error.message : ''}</p>
      <p data-cy="result">{result}</p>
    </div>
  );
}

describe('useAction', () => {
  it('виконує функцію з аргументами й повертає результат', () => {
    const fn = cy.stub().callsFake(async (arg) => `готово: ${arg}`);
    cy.mount(<Probe fn={fn} />);
    cy.contains('button', 'go').click();
    cy.get('[data-cy=result]').should('have.text', 'готово: вхід');
    cy.get('[data-cy=error]').should('have.text', '');
  });

  it('показує loading, поки виконується дія', () => {
    const fn = () => new Promise((resolve) => setTimeout(() => resolve('ok'), 300));
    cy.mount(<Probe fn={fn} />);
    cy.contains('button', 'go').click();
    cy.get('[data-cy=loading]').should('have.text', 'true');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });

  it('зберігає помилку', () => {
    const fn = async () => {
      throw new Error('Не вдалося');
    };
    cy.mount(<Probe fn={fn} />);
    cy.contains('button', 'go').click();
    cy.get('[data-cy=error]').should('have.text', 'Не вдалося');
    cy.get('[data-cy=result]').should('have.text', 'failed');
    cy.get('[data-cy=loading]').should('have.text', 'false');
  });
});
