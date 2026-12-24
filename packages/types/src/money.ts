/**
 * Représentation de la monnaie.
 * Les montants sont toujours exprimés en unités mineures ENTIÈRES
 * (ex. XOF n'a pas de décimales -> Int). Aucun flottant binaire.
 */
export interface Money {
  /** Montant en unités mineures entières (ex. 1500 = 1500 XOF). */
  amountMinor: number;
  /** Code devise ISO 4217, ex. "XOF". */
  currency: string;
}

/** Convertit un montant entier mineur en nombre décimal lisible. */
export function minorToDecimal(amountMinor: number, minorUnits = 0): number {
  return amountMinor / Math.pow(10, minorUnits);
}

/** Convertit un montant décimal en unités mineures entières (arrondi banque). */
export function decimalToMinor(amount: number, minorUnits = 0): number {
  return Math.round(amount * Math.pow(10, minorUnits));
}
