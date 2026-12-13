import type { Expense } from '../../shared/types/domain';
import { CATEGORY_META } from '../../shared/utils/format';

export type StatusFilter = 'all' | 'pending' | 'paid' | 'installments';
export type SortColumn = 'name' | 'status' | 'dueDay' | 'amountClp';
export type SortDirection = 'ascending' | 'descending';

export interface SortState {
  column: SortColumn;
  direction: SortDirection;
}

const NO_DUE_DAY = 99;

const esCollator = new Intl.Collator('es-CL', { numeric: true, sensitivity: 'base' });

const FILTER_PREDICATES: Record<StatusFilter, (expense: Expense) => boolean> = {
  all: () => true,
  pending: (expense) => !expense.isPaid,
  paid: (expense) => expense.isPaid,
  installments: (expense) => expense.isInstallment,
};

const COMPARATORS: Record<SortColumn, (a: Expense, b: Expense) => number> = {
  name: (a, b) => esCollator.compare(a.name, b.name),
  status: (a, b) => Number(a.isPaid) - Number(b.isPaid),
  dueDay: (a, b) => (a.dueDay ?? NO_DUE_DAY) - (b.dueDay ?? NO_DUE_DAY),
  amountClp: (a, b) => a.amountClp - b.amountClp,
};

function matchesQuery(expense: Expense, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return [expense.name, CATEGORY_META[expense.category].label, expense.notes ?? ''].some((text) =>
    text.toLowerCase().includes(normalizedQuery),
  );
}

export function selectVisibleExpenses(
  expenses: Expense[],
  filter: StatusFilter,
  query: string,
  sort: SortState,
): Expense[] {
  const normalizedQuery = query.trim().toLowerCase();
  const factor = sort.direction === 'ascending' ? 1 : -1;
  const compare = COMPARATORS[sort.column];

  return expenses
    .filter((expense) => FILTER_PREDICATES[filter](expense) && matchesQuery(expense, normalizedQuery))
    .sort((a, b) => factor * compare(a, b));
}

export function sumByStatus(expenses: Expense[]) {
  return expenses.reduce(
    (totals, expense) => {
      totals.total += expense.amountClp;
      if (expense.isPaid) totals.paid += expense.amountClp;
      else totals.pending += expense.amountClp;
      return totals;
    },
    { total: 0, paid: 0, pending: 0 },
  );
}

export function nextSort(current: SortState, column: SortColumn): SortState {
  const direction =
    current.column === column && current.direction === 'ascending' ? 'descending' : 'ascending';
  return { column, direction };
}
