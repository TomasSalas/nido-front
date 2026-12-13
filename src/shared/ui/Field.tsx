import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

interface FieldProps {
  id: string;
  label: ReactNode;
  error?: string;
  hint?: string;
  size?: 'md' | 'sm';
  className?: string;
  children: ReactNode;
}

/** Label + control + error message. The control must use `id` and `errorId(id)`. */
export function Field({ id, label, error, hint, size = 'md', className, children }: FieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn(
          'mb-1.5 block font-semibold',
          size === 'md' ? 'text-sm text-stone-ink' : 'text-xs text-stone-muted',
        )}
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId(id)} className="mt-1.5 text-xs font-medium text-crimson-700">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-stone-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function errorId(fieldId: string): string {
  return `${fieldId}-error`;
}

/** aria props that link a control to its Field error message. */
export function invalidProps(fieldId: string, error?: string) {
  return {
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId(fieldId) : undefined,
  };
}
