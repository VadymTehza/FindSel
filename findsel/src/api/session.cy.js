import { getSession, setSession } from './session.js';

describe('session', () => {
  beforeEach(() => window.localStorage.clear());

  it('повертає null, якщо сесії немає', () => {
    expect(getSession()).to.eq(null);
  });

  it('зберігає id користувача як рядок', () => {
    setSession(5);
    expect(getSession()).to.eq('5');
  });

  it('очищає сесію', () => {
    setSession('5');
    setSession(null);
    expect(getSession()).to.eq(null);
  });
});
