import * as React from 'react';

type Tone = 'green' | 'gold' | 'neutral' | 'red' | 'blue';

const tones: Record<Tone, string> = {
  green: 'bg-brand-green-100 text-brand-green-800',
  gold: 'bg-brand-gold-100 text-brand-gold-800',
  neutral: 'bg-brand-sand-100 text-brand-sand-800',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-700',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ tone = 'neutral', className = '', ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
