import * as React from 'react';
import { Badge } from './Badge';
import { Price } from './Price';

export interface ProductCardProps {
  name: string;
  imageUrl?: string | null;
  priceMinor?: number | null;
  currency?: string;
  saleMinor?: number | null;
  origin?: 'LOCAL' | 'IMPORTED' | null;
  isOrganic?: boolean;
  href?: string;
}

export function ProductCard({
  name,
  imageUrl,
  priceMinor,
  currency = 'XOF',
  saleMinor,
  origin,
  isOrganic,
  href = '#',
}: ProductCardProps) {
  return (
    <a
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-brand-sand-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="aspect-square w-full overflow-hidden bg-brand-sand-100">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-brand-sand-400">
            Image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex flex-wrap gap-1">
          {origin === 'LOCAL' && <Badge tone="green">Local</Badge>}
          {origin === 'IMPORTED' && <Badge tone="gold">Importé</Badge>}
          {isOrganic && <Badge tone="green">Bio</Badge>}
        </div>
        <h3 className="line-clamp-2 text-sm font-medium text-brand-sand-900">{name}</h3>
        {priceMinor != null && (
          <Price amountMinor={priceMinor} currency={currency} compareMinor={saleMinor} size="md" />
        )}
      </div>
    </a>
  );
}
