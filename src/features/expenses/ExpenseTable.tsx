import { Pencil, Trash2 } from 'lucide-react';
import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import type { Expense, Period } from '../../shared/types/domain';
import { Badge, CategoryBadge } from '../../shared/ui/Badge';
import { cn } from '../../shared/utils/cn';
import { getInstallment, pluralize } from '../../shared/utils/expense';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';
import { PaidToggle } from './PaidToggle';
import { sumByStatus } from './expenses.selectors';

interface ExpenseTableProps {
  period: Period;
  expenses: Expense[];
  onTogglePaid: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

function ExpenseRow({
  expense,
  onTogglePaid,
  onEdit,
  onDelete,
}: {
  expense: Expense;
} & Pick<ExpenseTableProps, 'onTogglePaid' | 'onEdit' | 'onDelete'>) {
  const installment = getInstallment(expense);
  const mutedWhenPaid = expense.isPaid ? 'text-stone-muted' : 'text-stone-ink';

  return (
    <tr className={cn('group transition-colors hover:bg-pine-50/60', expense.isPaid && 'bg-stone-ground/40')}>
      <th scope="row" className="px-5 py-3 font-normal">
        <div className="flex items-start gap-3">
          <span className="mt-0.5">
            <PaidToggle expense={expense} onToggle={onTogglePaid} />
          </span>
          <div className="min-w-0">
            <span
              className={cn(
                'block font-semibold leading-snug',
                mutedWhenPaid,
                expense.isPaid && 'line-through decoration-stone-border decoration-2',
              )}
            >
              {expense.name}
            </span>
            {expense.paidFrom === 'ahorros' ? (
              <Badge tone="success" className="mt-1">
                Con ahorros
              </Badge>
            ) : null}
            {expense.clientNumber ? (
              <p className="mt-0.5 text-xs text-stone-muted">
                N° cliente:{' '}
                <span className="select-all break-all font-semibold text-stone-ink">{expense.clientNumber}</span>
              </p>
            ) : null}
            {expense.notes ? (
              <p className="mt-0.5 max-w-xs truncate text-xs text-stone-muted">{expense.notes}</p>
            ) : null}
          </div>
        </div>
      </th>

      <td data-label="Estado" className="px-4 py-3">
        <button
          type="button"
          onClick={() => onTogglePaid(expense)}
          className={cn(
            'inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-opacity hover:opacity-80',
            expense.isPaid ? 'bg-moss-100 text-moss-700' : 'bg-amber-100 text-amber-700',
          )}
        >
          <span
            className={cn('h-1.5 w-1.5 rounded-full', expense.isPaid ? 'bg-moss-700' : 'bg-amber-700')}
            aria-hidden="true"
          />
          {expense.isPaid ? 'Pagado' : 'Pendiente'}
        </button>
      </td>

      <td data-label="Categoría" className="px-4 py-3">
        <CategoryBadge category={expense.category} />
      </td>

      <td data-label="Cuota" className="px-4 py-3">
        {installment ? (
          <InstallmentProgress
            current={installment.current}
            total={installment.total}
            year={expense.year}
            month={expense.month}
            compact
          />
        ) : (
          <span className="text-xs text-stone-muted">Mensual</span>
        )}
      </td>

      <td
        data-label="Monto"
        className={cn('tabular-nums px-4 py-3 text-right text-[15px] font-bold', mutedWhenPaid)}
      >
        {formatClp(expense.amountClp)}
      </td>

      <td data-label="Acciones" className="px-5 py-3 text-right">
        <div className="inline-flex items-center justify-end gap-1 transition-opacity lg:opacity-60 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(expense)}
            aria-label={`Editar ${expense.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(expense)}
            aria-label={`Eliminar ${expense.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-stone-muted transition-colors hover:bg-crimson-100 hover:text-crimson-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export function ExpenseTable({
  period,
  expenses,
  onTogglePaid,
  onEdit,
  onDelete,
}: ExpenseTableProps) {
  const totals = sumByStatus(expenses);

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
              Estado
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
            <th scope="col" className="px-5 py-3 text-right">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-subtle">
          {expenses.map((expense) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              onTogglePaid={onTogglePaid}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
        <tfoot className="border-t border-stone-border bg-stone-ground/80 text-xs font-semibold">
          <tr>
            <td colSpan={4} className="px-5 py-3.5 text-stone-muted">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <span>{pluralize(expenses.length, 'gasto')}</span>
                <span className="tabular-nums text-moss-700">Pagado: {formatClp(totals.paid)}</span>
                <span className="tabular-nums text-amber-700">
                  Pendiente: {formatClp(totals.pending)}
                </span>
                {totals.savingsPaid > 0 ? (
                  <span className="tabular-nums text-stone-ink">
                    Descontado de ahorros: -{formatClp(totals.savingsPaid)}
                  </span>
                ) : null}
                {totals.savingsPending > 0 ? (
                  <span className="tabular-nums">
                    Por descontar de ahorros: {formatClp(totals.savingsPending)}
                  </span>
                ) : null}
              </div>
            </td>
            <td className="tabular-nums px-4 py-3.5 text-right text-base font-bold text-stone-ink">
              {formatClp(totals.total)}
            </td>
            <td className="px-5 py-3.5" />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
