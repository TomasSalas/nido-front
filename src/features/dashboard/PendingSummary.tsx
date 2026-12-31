import { Link } from 'react-router-dom';
import type { Expense, MonthlySummary, Period } from '../../shared/types/domain';
import { pluralize } from '../../shared/utils/expense';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';

const VISIBLE_PAYMENTS = 5;

interface PendingSummaryProps {
  period: Period;
  expenses: Expense[];
  summary: MonthlySummary;
}

/** Unpaid expenses with an amount: the ones with a due day first, then the largest. */
function pendingPayments(expenses: Expense[]): Expense[] {
  return expenses
    .filter((expense) => !expense.isPaid && expense.amountClp > 0)
    .sort((a, b) => (a.dueDay ?? 99) - (b.dueDay ?? 99) || b.amountClp - a.amountClp);
}

/** What is left to pay this month. Read-only: paying happens in the ledger. */
export function PendingSummary({ period, expenses, summary }: PendingSummaryProps) {
  const pending = pendingPayments(expenses);
  const allPaid = summary.pendingCount === 0;

  return (
    <section className="nido-card p-5 sm:p-6">
      <h2 className="text-xl font-bold">
        {allPaid
          ? `Todo pagado en ${formatPeriodLabel(period).toLowerCase()}`
          : `Faltan ${summary.pendingCount} de ${pluralize(summary.totalCount, 'pago')}`}
      </h2>

      {pending.length > 0 ? (
        <ul className="mt-3 divide-y divide-stone-subtle">
          {pending.slice(0, VISIBLE_PAYMENTS).map((expense) => (
            <li key={expense.id} className="flex items-baseline justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{expense.name}</p>
                {expense.dueDay !== null ? (
                  <p className="text-xs text-stone-muted">Vence el {expense.dueDay}</p>
                ) : null}
              </div>
              <span className="tabular-nums shrink-0 text-sm font-bold">{formatClp(expense.amountClp)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <Link
        to={allPaid ? '/gastos' : '/gastos?estado=pendientes'}
        className="mt-4 flex min-h-11 items-center justify-center rounded-md bg-pine-900 px-5 text-sm font-bold text-pine-ink transition-colors hover:bg-pine-800 sm:min-h-10"
      >
        {allPaid ? 'Ver gastos' : `Ver ${pluralize(summary.pendingCount, 'pendiente')}`}
      </Link>
    </section>
  );
}
