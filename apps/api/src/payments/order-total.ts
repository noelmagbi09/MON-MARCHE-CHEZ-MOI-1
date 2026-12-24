export interface OrderTotalInput {
  items: { lineTotal: number }[];
  discountTotal: number;
  deliveryFee: number;
  taxTotal: number;
}

/**
 * Recalcule le total à partir des instantanés persisted dans PostgreSQL.
 * Aucun montant envoyé par le navigateur n'entre dans ce calcul.
 */
export function calculateOrderTotal(order: OrderTotalInput): number {
  const subtotal = order.items.reduce((sum, item) => sum + item.lineTotal, 0);
  return subtotal - order.discountTotal + order.deliveryFee + order.taxTotal;
}
