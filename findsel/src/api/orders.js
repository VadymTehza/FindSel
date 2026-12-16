import { ApiError } from './client.js';
import { getTotals } from '../utils/cartTotals.js';

// Формує замовлення з вмісту кошика (суми рахуємо на клієнті)
export function buildOrder({ user, lines, promo, form }) {
  if (lines.length === 0) throw new ApiError('Кошик порожній', 400);
  if (!form.city.trim() || !form.branch.trim()) {
    throw new ApiError('Вкажіть місто та відділення доставки', 400);
  }
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const totals = getTotals(subtotal, promo);
  return {
    type: 'order',
    userId: String(user.id),
    items: lines.map((l) => ({
      productId: String(l.id),
      title: l.title,
      price: l.price,
      image: l.image,
      qty: l.qty,
    })),
    subtotal,
    delivery: totals.delivery,
    commission: totals.commission,
    discount: totals.discount,
    total: totals.total,
    status: 'В дорозі',
    ttn: String(Math.floor(2e10 + Math.random() * 1e10)),
    payment: form.payment,
    address: { city: form.city.trim(), branch: form.branch.trim() },
    comment: form.comment.trim(),
    createdAt: new Date().toISOString(),
  };
}
