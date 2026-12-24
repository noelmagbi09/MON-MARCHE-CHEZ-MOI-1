import { calculateOrderTotal } from './order-total';

describe('calculateOrderTotal', () => {
  it('recalcule le total depuis les lignes persistées, sans montant navigateur', () => {
    expect(
      calculateOrderTotal({
        items: [{ lineTotal: 1000 }, { lineTotal: 500 }],
        discountTotal: 200,
        deliveryFee: 300,
        taxTotal: 100,
      }),
    ).toBe(1700);
  });

  it('conserve les montants en unités mineures entières', () => {
    expect(
      calculateOrderTotal({ items: [{ lineTotal: 1500 }], discountTotal: 0, deliveryFee: 0, taxTotal: 0 }),
    ).toBe(1500);
  });
});
