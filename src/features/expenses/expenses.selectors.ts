import type { Expense } from '../../shared/types/domain';
import { CATEGORY_META } from '../../shared/utils/format';

export type StatusFilter = 'all' | 'pending' | 'paid' | 'installments';
const esCollator = new Intl.Collator('es-CL', { numeric: true, sensitivity: 'base' });

const FILTER_PREDICATES: Record<StatusFilter, (expense: Expense) => boolean> = {
  all: () => true,
  pending: (expense) => !expense.isPaid,
  paid: (expense) => expense.isPaid,
  installments: (expense) => expense.isInstallment,
};

function byName(a: Expense, b: Expense): number {
  return esCollator.compare(a.name, b.name) || a.id.localeCompare(b.id);
}

function matchesQuery(expense: Expense, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return [expense.name, CATEGORY_META[expense.category].label, expense.notes ?? '', expense.clientNumber ?? ''].some(
    (text) => text.toLowerCase().includes(normalizedQuery),
  );
}

/** Expenses matching the filter and search, always in alphabetical order. */
export function selectVisibleExpenses(
  expenses: Expense[],
  filter: StatusFilter,
  query: string,
): Expense[] {
  const normalizedQuery = query.trim().toLowerCase();

  return expenses
    .filter((expense) => FILTER_PREDICATES[filter](expense) && matchesQuery(expense, normalizedQuery))
    .sort(byName);
}

/** Totals paid from salary, with what savings pay kept apart. */
export function sumByStatus(expenses: Expense[]) {
  return expenses.reduce(
    (totals, expense) => {
      if (expense.paidFrom === 'ahorros') {
        if (expense.isPaid) totals.savingsPaid += expense.amountClp;
        else totals.savingsPending += expense.amountClp;
        return totals;
      }
      totals.total += expense.amountClp;
      if (expense.isPaid) totals.paid += expense.amountClp;
      else totals.pending += expense.amountClp;
      return totals;
    },
    { total: 0, paid: 0, pending: 0, savingsPaid: 0, savingsPending: 0 },
  );
}
