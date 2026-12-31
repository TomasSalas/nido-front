import { ChevronRight } from 'lucide-react';
import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import type { Expense, Period } from '../../shared/types/domain';
import { Badge, CategoryBadge } from '../../shared/ui/Badge';
import { cn } from '../../shared/utils/cn';
import { getInstallment } from '../../shared/utils/expense';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';
import { PaidToggle } from './PaidToggle';
import { sumByStatus } from './expenses.selectors';

interface ExpenseTableProps {
  period: Period;
  expenses: Expense[];
  onTogglePaid: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
}

function ExpenseRow({
  expense,
  onTogglePaid,
  onEdit,
}: {
  expense: Expense;
} & Pick<ExpenseTableProps, 'onTogglePaid' | 'onEdit'>) {
  const installment = getInstallment(expense);
  const mutedWhenPaid = expense.isPaid ? 'text-stone-muted' : 'text-stone-ink';

  return (
    // The whole row opens the expense. The name is a real button, so keyboards reach it too:
    // its click bubbles up to the row.
    <tr onClick={() => onEdit(expense)} className="cursor-pointer transition-colors hover:bg-pine-50 active:bg-pine-50">
      <th scope="row" className="px-5 py-3 font-normal">
        <div className="flex items-start gap-3">
          <PaidToggle expense={expense} onToggle={onTogglePaid} />
          <div className="min-w-0">
            <button
              type="button"
              aria-label={`Editar ${expense.name}`}
              className={cn('mt-0.5 block text-left font-semibold leading-snug', mutedWhenPaid)}
            >
              {expense.name}
            </button>
            {expense.paidFrom === 'ahorros' ? (
              <Badge tone="success" className="mt-1">
                Con ahorros
              </Badge>
            ) : null}
            {expense.clientNumber ? (
              <p className="mt-0.5 text-xs text-stone-muted">
                N° cliente:{' '}
                {/* Selecting the number to copy it must not open the expense. */}
                <span
                  onClick={(e) => e.stopPropagation()}
                  className="cursor-text select-all break-all font-semibold text-stone-ink"
                >
                  {expense.clientNumber}
                </span>
              </p>
            ) : null}
            {expense.notes ? (
              <p className="mt-0.5 max-w-xs truncate text-xs text-stone-muted">{expense.notes}</p>
            ) : null}
          </div>
        </div>
      </th>

      <td className="nido-cell-category px-4 py-3">
        <CategoryBadge category={expense.category} />
      </td>

      <td className="nido-cell-installment px-4 py-3">
        {installment ? (
          <InstallmentProgress
            current={installment.current}
            total={installment.total}
            year={expense.year}
            month={expense.month}
            compact
          />
        ) : null}
      </td>

      <td
        className={cn('nido-cell-amount tabular-nums px-4 py-3 text-right text-[15px] font-bold', mutedWhenPaid)}
      >
        {formatClp(expense.amountClp)}
      </td>

      <td className="nido-cell-open py-3 pr-5 text-stone-muted">
        <ChevronRight className="ml-auto h-4 w-4" aria-hidden="true" />
      </td>
    </tr>
  );
}

function TotalFigure({
  label,
  value,
  swatch,
  className,
  valueClassName = 'text-[15px] font-bold',
}: {
  label: string;
  value: number;
  swatch?: string;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4 @min-[720px]:block', className)}>
      <dt className="text-[13px] text-stone-muted">
        {swatch ? (
          <span className={cn('mr-2 inline-block h-2.5 w-2.5 rounded-[2px]', swatch)} aria-hidden="true" />
        ) : null}
        {label}
      </dt>
      <dd className={cn('tabular-nums text-stone-ink @min-[720px]:mt-0.5', valueClassName)}>{formatClp(value)}</dd>
    </div>
  );
}

export function ExpenseTable({
  period,
  expenses,
  onTogglePaid,
  onEdit,
}: ExpenseTableProps) {
  const totals = sumByStatus(expenses);
  const savingsTotal = totals.savingsPaid + totals.savingsPending;

  return (
    <div tabIndex={0} role="region" aria-labelledby="expenses-table-caption" className="nido-table-wrapper">
      <table className="nido-table text-left text-sm">
        <caption id="expenses-table-caption" className="sr-only">
          Listado de gastos de {formatPeriodLabel(period)}
        </caption>
        <thead className="bg-stone-ground text-xs font-semibold text-stone-muted">
          <tr>
            <th scope="col" className="px-5 py-3">
              Gasto
            </th>
            <th scope="col" className="px-4 py-3">
              Categoría
            </th>
            <th scope="col" className="px-4 py-3">
              Cuota
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Monto
            </th>
            <td className="w-10" />
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-subtle">
          {expenses.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              onTogglePaid={onTogglePaid}
              onEdit={onEdit}
            />
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5} className="border-t border-stone-border bg-stone-ground/80 px-4 py-3 @min-[720px]:px-5 @min-[720px]:py-4">
              {/* Narrow: a receipt that adds up line by line. Wide: figures in a row, total under the amounts. */}
              <dl className="flex flex-col gap-2 @min-[720px]:flex-row @min-[720px]:items-end @min-[720px]:gap-10 @min-[720px]:pr-9">
                <TotalFigure label="Pagado" value={totals.paid} swatch="bg-moss-700" />
                <TotalFigure label="Pendiente" value={totals.pending} swatch="bg-amber-500" />
                <TotalFigure
                  label={savingsTotal > 0 ? 'Total del sueldo' : 'Total'}
                  value={totals.total}
                  className="border-t border-stone-border pt-2 @min-[720px]:order-last @min-[720px]:ml-auto @min-[720px]:border-0 @min-[720px]:pt-0 @min-[720px]:text-right"
                  valueClassName="text-lg font-extrabold @min-[720px]:text-xl"
                />
                {savingsTotal > 0 ? <TotalFigure label="Aparte, con ahorros" value={savingsTotal} /> : null}
              </dl>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
