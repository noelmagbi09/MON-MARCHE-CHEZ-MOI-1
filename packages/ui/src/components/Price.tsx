import * as React from 'react';
import { minorToDecimal } from '@lmcm/shared-types';

export interface PriceProps {
  amountMinor: number;
  currency: string;
  compareMinor?: number | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = { sm: 'text-sm', md: 'text-base', lg: 'text-2xl' } as const;

/** Affiche un montant en devise à partir d'unités mineures entières. */
export function Price({ amountMinor, currency, compareMinor, className = '', size = 'md' }: PriceProps) {
  const fmt = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'XOF' ? 0 : 2,
  });
  return (
    <span className={`font-semibold text-brand-sand-900 ${sizeMap[size]} ${className}`}>
      {fmt.format(minorToDecimal(amountMinor, currency === 'XOF' ? 0 : 2))}
      {compareMinor != null && compareMinor > amountMinor && (
        <span className="ml-2 text-sm font-normal text-brand-sand-400 line-through">
          {fmt.format(minorToDecimal(compareMinor, currency === 'XOF' ? 0 : 2))}
        </span>
      )}
    </span>
  );
}
