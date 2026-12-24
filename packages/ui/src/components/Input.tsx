import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, className = '', id, ...props },
  ref,
) {
  const inputId = id ?? React.useId();
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-brand-sand-800">
          {label}
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        className={`rounded-xl border px-3 py-2 text-sm outline-none transition-colors focus:border-brand-green-500 focus:ring-2 focus:ring-brand-green-200 ${
          error ? 'border-red-400' : 'border-brand-sand-300'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
});
