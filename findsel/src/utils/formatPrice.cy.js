import { formatPrice } from './formatPrice.js';

describe('formatPrice', () => {
  it('додає «грн» до числа', () => {
    expect(formatPrice(300)).to.eq('300грн');
  });

  it('приймає число-рядок', () => {
    expect(formatPrice('450')).to.eq('450грн');
  });

  it('форматує великі суми з роздільником розрядів', () => {
    const text = formatPrice(18500);
    expect(text.endsWith('грн')).to.eq(true);
    expect(text).to.eq(`${(18500).toLocaleString('uk-UA')}грн`);
    expect(text.length).to.be.greaterThan('18500грн'.length - 1);
  });
});
