import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'ghost-danger' | 'danger';
type ButtonSize = 'md' | 'sm' | 'lg' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-pine-900 text-pine-ink hover:bg-pine-800',
  secondary: 'border border-stone-ink/80 bg-transparent text-stone-ink hover:bg-stone-ink hover:text-pine-ink',
  ghost: 'text-stone-muted hover:bg-stone-subtle hover:text-stone-ink',
  'ghost-danger': 'text-crimson-700 hover:bg-crimson-100',
  danger: 'bg-crimson-700 text-white hover:bg-crimson-700/90',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 gap-1.5 rounded-xl px-3.5 text-xs',
  md: 'min-h-11 gap-2 rounded-xl px-5 text-sm sm:min-h-10',
  lg: 'min-h-12 gap-2 rounded-xl px-7 text-[15px]',
  icon: 'h-9 w-9 rounded-xl',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-bold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}
