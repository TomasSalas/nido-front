import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PartyPopper } from 'lucide-react';
import type { Expense, Period } from '../../shared/types/domain';
import { Badge } from '../../shared/ui/Badge';
import { Pagination } from '../../shared/ui/Pagination';
import { getInstallment, isDueSoon } from '../../shared/utils/expense';
import { CATEGORY_META, formatClp, formatPeriodLabel, getCurrentPeriod, isSamePeriod } from '../../shared/utils/format';
import { PaidToggle } from '../expenses/PaidToggle';

const PAGE_SIZE = 10;

interface PendingListProps {
  period: Period;
  expenses: Expense[];
  onTogglePaid: (expense: Expense) => void;
}

export function PendingList({ period, expenses, onTogglePaid }: PendingListProps) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [period.year, period.month]);

  const pending = useMemo(
    () => expenses.filter((expense) => !expense.isPaid && expense.amountClp > 0),
    [expenses],
  );
  const totalPages = Math.max(1, Math.ceil(pending.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = pending.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const isCurrentPeriod = isSamePeriod(period, getCurrentPeriod());

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-stone-ink">
          Por pagar <span className="tabular-nums font-normal text-stone-muted">{pending.length}</span>
        </h2>
        <Link
          to="/gastos"
          className="text-sm font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500"
        >
          Ver todos los gastos
        </Link>
      </div>

      {pending.length === 0 ? (
        <p className="mt-5 flex items-center gap-2.5 rounded-lg bg-moss-100 px-4 py-3.5 text-sm font-medium text-moss-700">
          <PartyPopper className="h-4 w-4 shrink-0" aria-hidden="true" />
          Todo al día en {formatPeriodLabel(period)}.
        </p>
      ) : (
        <>
          <ul className="nido-card mt-3 divide-y divide-stone-subtle px-5">
            {visible.map((expense) => {
              const installment = getInstallment(expense);
              const dueSoon = isDueSoon(expense, isCurrentPeriod);
              return (
                <li key={expense.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <PaidToggle expense={expense} onToggle={onTogglePaid} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-ink">{expense.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-muted">
                        <span>{CATEGORY_META[expense.category].label}</span>
                        {installment ? (
                          <span className="tabular-nums">
                            Cuota {installment.current} de {installment.total}
                          </span>
                        ) : null}
                        {expense.dueDay ? (
                          <Badge tone={dueSoon ? 'warning' : 'neutral'}>
                            {dueSoon ? `Vence el ${expense.dueDay}` : `Día ${expense.dueDay}`}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <span className="tabular-nums shrink-0 text-[15px] font-bold text-stone-ink">
                    {formatClp(expense.amountClp)}
                  </span>
                </li>
              );
            })}
          </ul>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
            label="Paginación de pendientes de pago"
          />
        </>
      )}
    </section>
  );
}
