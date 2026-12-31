import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  iconLeft?: ReactNode;
  /** Shows a clear button while the controlled `value` is not empty. */
  onClear?: () => void;
}

/** Text input, adapted from the react-component library. Pair it with Field for label and error. */
export function Input({ className, iconLeft, onClear, type = 'text', ...props }: InputProps) {
  const showClear = Boolean(onClear && props.value);

  return (
    <div className="relative">
      {iconLeft ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-muted"
        >
          {iconLeft}
        </span>
      ) : null}
      <input
        type={type}
        className={cn('nido-input', Boolean(iconLeft) && 'pl-10', Boolean(onClear) && 'pr-10', className)}
        {...props}
      />
      {showClear ? (
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.parentElement?.querySelector('input')?.focus();
            onClear?.();
          }}
          aria-label="Limpiar"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
