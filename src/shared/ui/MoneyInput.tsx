import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '../utils/cn';

interface MoneyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  ref?: Ref<HTMLInputElement>;
}

/** CLP amount input with "$" prefix and "CLP" suffix. */
export function MoneyInput({ className, ...props }: MoneyInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-muted"
      >
        $
      </span>
      <input
        type="text"
        inputMode="numeric"
        className={cn('nido-input tabular-nums pl-8 pr-14 font-semibold', className)}
        {...props}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-muted"
      >
        CLP
      </span>
    </div>
  );
}
