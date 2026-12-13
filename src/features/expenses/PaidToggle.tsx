import { Check } from 'lucide-react';
import type { Expense } from '../../shared/types/domain';
import { cn } from '../../shared/utils/cn';

interface PaidToggleProps {
  expense: Expense;
  onToggle: (expense: Expense) => void;
  size?: 'sm' | 'md';
}

/** Round checkbox-like button that flips an expense between paid and pending. */
export function PaidToggle({ expense, onToggle, size = 'sm' }: PaidToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(expense)}
      aria-pressed={expense.isPaid}
      aria-label={`Marcar ${expense.name} como ${expense.isPaid ? 'pendiente' : 'pagado'}`}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border-2 transition-all duration-150 active:scale-90',
        size === 'sm' ? 'h-5 w-5' : 'h-6 w-6',
        expense.isPaid
          ? 'border-moss-700 bg-moss-700 text-white'
          : 'border-stone-border bg-stone-surface text-transparent hover:border-moss-700 hover:bg-moss-100 hover:text-moss-700',
      )}
    >
      <Check className={cn(size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5', 'stroke-[3]')} aria-hidden="true" />
    </button>
  );
}
