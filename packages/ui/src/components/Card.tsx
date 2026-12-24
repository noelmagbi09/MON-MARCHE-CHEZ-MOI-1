import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({ padded = true, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-brand-sand-200 bg-white shadow-sm ${padded ? 'p-4' : ''} ${className}`}
      {...props}
    />
  );
}
