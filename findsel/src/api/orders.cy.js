import { buyer } from '../../cypress/support/data.js';
import { buildOrder } from './orders.js';

const lines = [{ id: 10, title: 'Ноутбук Asus', price: 300, image: 'img', qty: 2 }];
const form = { payment: 'cash', city: ' Київ ', branch: ' 12 ', comment: ' привіт ' };

describe('api/orders: buildOrder', () => {
  it('не приймає порожній кошик', () => {
    expect(() => buildOrder({ user: buyer, lines: [], promo: false, form })).to.throw('Кошик порожній');
  });

  it('вимагає місто й відділення', () => {
    expect(() => buildOrder({ user: buyer, lines, promo: false, form: { ...form, city: '' } })).to.throw('відділення');
    expect(() => buildOrder({ user: buyer, lines, promo: false, form: { ...form, branch: ' ' } })).to.throw('відділення');
  });

  it('формує замовлення з правильними сумами', () => {
    const order = buildOrder({ user: buyer, lines, promo: false, form });
    expect(order).to.include({ type: 'order', userId: '2', subtotal: 600, delivery: 95, commission: 50, discount: 0, total: 745, status: 'В дорозі', payment: 'cash', comment: 'привіт' });
    expect(order.items[0]).to.deep.eq({ productId: '10', title: 'Ноутбук Asus', price: 300, image: 'img', qty: 2 });
    expect(order.address).to.deep.eq({ city: 'Київ', branch: '12' });
    expect(order.ttn).to.match(/^\d{11}$/);
    expect(new Date(order.createdAt).toString()).to.not.eq('Invalid Date');
  });

  it('враховує промокод', () => {
    expect(buildOrder({ user: buyer, lines, promo: true, form }).total).to.eq(695);
  });
});
