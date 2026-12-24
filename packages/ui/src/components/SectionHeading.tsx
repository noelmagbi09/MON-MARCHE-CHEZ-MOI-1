import * as React from 'react';
import { Container } from './Container';

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeading({ title, subtitle, action }: SectionHeadingProps) {
  return (
    <Container className="flex items-end justify-between py-6">
      <div>
        <h2 className="text-xl font-bold text-brand-sand-900 sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-brand-sand-600">{subtitle}</p>}
      </div>
      {action}
    </Container>
  );
}
