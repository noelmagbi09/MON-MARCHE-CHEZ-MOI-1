import * as React from 'react';

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: keyof React.JSX.IntrinsicElements;
}

export function Container({ as: Tag = 'div', className = '', ...props }: ContainerProps) {
  const Component = Tag as React.ElementType;
  return <Component className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`} {...props} />;
}
