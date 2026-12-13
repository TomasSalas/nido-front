import type { Expense } from '../types/domain';

export interface InstallmentInfo {
  current: number;
  total: number;
}

/** Returns the installment ratio when the expense is a complete installment debt. */
export function getInstallment(expense: Expense): InstallmentInfo | null {
  if (!expense.isInstallment || !expense.currentInstallment || !expense.totalInstallments) {
    return null;
  }
  return { current: expense.currentInstallment, total: expense.totalInstallments };
}

/** "1 gasto" / "3 gastos" */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Unpaid expense due within the next `windowDays` days of the current month. */
export function isDueSoon(
  expense: Expense,
  isCurrentPeriod: boolean,
  today = new Date().getDate(),
  windowDays = 3,
): boolean {
  return (
    isCurrentPeriod && !expense.isPaid && expense.dueDay !== null && expense.dueDay <= today + windowDays
  );
}
