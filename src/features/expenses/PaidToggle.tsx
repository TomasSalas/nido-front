import { Check } from 'lucide-react';
import type { Expense } from '../../shared/types/domain';
import { cn } from '../../shared/utils/cn';

interface PaidToggleProps {
  expense: Expense;
  onToggle: (expense: Expense) => void;
}

/** Round checkbox-like button that flips an expense between paid and pending. */
export function PaidToggle({ expense, onToggle }: PaidToggleProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // The row behind it opens the expense.
        e.stopPropagation();
        onToggle(expense);
      }}
      aria-pressed={expense.isPaid}
      aria-label={`Marcar ${expense.name} como ${expense.isPaid ? 'pendiente' : 'pagado'}`}
      className={cn(
        // The ::before extends the tap area to 44px without moving the layout.
        "relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 before:absolute before:-inset-2.5 before:content-['']",
        expense.isPaid
          ? 'border-moss-700 bg-moss-700 text-white'
          : 'border-pine-300 bg-stone-surface text-transparent hover:border-moss-700 hover:bg-moss-100 hover:text-moss-700',
      )}
    >
      <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
    </button>
  );
}
