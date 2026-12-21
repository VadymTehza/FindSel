import { MAX_QTY, PROMO_CODE, getTotals } from './cartTotals.js';

describe('cartTotals', () => {
  it('експортує константи', () => {
    expect(MAX_QTY).to.eq(10);
    expect(PROMO_CODE).to.eq('FIND50');
  });

  it('порожній кошик не має додаткових витрат', () => {
    expect(getTotals(0, false)).to.deep.eq({ delivery: 0, commission: 0, discount: 0, total: 0 });
    expect(getTotals(0, true).total).to.eq(0);
  });

  it('додає доставку й комісію', () => {
    expect(getTotals(600, false)).to.deep.eq({ delivery: 95, commission: 50, discount: 0, total: 745 });
  });

  it('віднімає знижку за промокодом', () => {
    expect(getTotals(600, true)).to.deep.eq({ delivery: 95, commission: 50, discount: 50, total: 695 });
  });
});
