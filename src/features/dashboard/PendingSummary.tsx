import { Link } from 'react-router-dom';
import type { Expense, MonthlySummary, Period } from '../../shared/types/domain';
import { cn } from '../../shared/utils/cn';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';

interface PendingSummaryProps {
  period: Period;
  expenses: Expense[];
  summary: MonthlySummary;
}

function nextDue(expenses: Expense[]): Expense | null {
  return (
    expenses
      .filter((expense) => !expense.isPaid && expense.dueDay !== null)
      .sort((a, b) => (a.dueDay ?? 0) - (b.dueDay ?? 0))[0] ?? null
  );
}

function CountFigure({
  label,
  count,
  amount,
  swatch,
}: {
  label: string;
  count: number;
  amount: number;
  swatch?: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-sm text-stone-muted">
        {swatch ? <span className={cn('h-2.5 w-2.5 rounded-[2px]', swatch)} aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd className="mt-0.5 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
        <span className="tabular-nums text-3xl font-extrabold tracking-[-0.03em]">{count}</span>
        <span className="tabular-nums text-xs text-stone-muted sm:text-sm">{formatClp(amount)}</span>
      </dd>
    </div>
  );
}

/** Read-only payment status in counts and amounts, pointing to the ledger to act on it. */
export function PendingSummary({ period, expenses, summary }: PendingSummaryProps) {
  const upcoming = nextDue(expenses);
  const allPaid = summary.pendingCount === 0;
  // Amounts are salary only; what savings pay is stated below. Counts include every expense.
  const paidClp = summary.paidClp - summary.fromSavingsPaidClp;
  const totalClp = summary.totalClp - summary.fromSavingsClp;
  const paidShare = summary.totalCount > 0 ? (summary.paidCount / summary.totalCount) * 100 : 0;

  return (
    <section className="nido-card p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">
            {allPaid ? `Todo pagado en ${formatPeriodLabel(period).toLowerCase()}` : 'Pagos del mes'}
          </h2>
          {!allPaid && upcoming ? (
            <p className="mt-1 text-sm text-stone-muted">
              El próximo vence el día {upcoming.dueDay}: {upcoming.name}.
            </p>
          ) : null}
        </div>
        <Link
          to={allPaid ? '/gastos' : '/gastos?estado=pendientes'}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-pine-900 px-5 text-sm font-bold text-pine-ink transition-colors hover:bg-pine-800 sm:min-h-10"
        >
          {allPaid ? 'Ver gastos' : 'Gestionar pagos'}
        </Link>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-4">
        <CountFigure label="Pagaste" count={summary.paidCount} amount={paidClp} swatch="bg-moss-700" />
        <CountFigure label="Faltan" count={summary.pendingCount} amount={totalClp - paidClp} swatch="bg-amber-500" />
        <CountFigure label="Total" count={summary.totalCount} amount={totalClp} />
      </dl>
      {summary.fromSavingsClp > 0 ? (
        <p className="tabular-nums mt-3 text-sm text-stone-muted">
          Montos del sueldo. Con ahorros: {formatClp(summary.fromSavingsPaidClp)} descontados de{' '}
          {formatClp(summary.fromSavingsClp)}.
        </p>
      ) : null}

      <div
        className="mt-4 flex h-2 gap-[2px] overflow-hidden rounded-full bg-stone-subtle"
        role="img"
        aria-label={`${summary.paidCount} de ${summary.totalCount} pagos hechos`}
      >
        {paidShare > 0 ? <div className="h-full bg-moss-700" style={{ width: `${paidShare}%` }} /> : null}
        {paidShare < 100 ? <div className="h-full flex-1 bg-amber-500" /> : null}
      </div>
    </section>
  );
}
