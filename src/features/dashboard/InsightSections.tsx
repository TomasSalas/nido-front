import { RankedBars } from '../../shared/charts/RankedBars';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { getInstallment, pluralize } from '../../shared/utils/expense';
import { CATEGORY_META, formatClp, formatEstimatedEndMonth } from '../../shared/utils/format';

/** Where the salary goes, by category. What savings pay is left out. */
export function CategorySection({ summary }: { summary: MonthlySummary }) {
  const totalClp = summary.totalClp - summary.fromSavingsClp;
  const items = summary.byCategory
    .filter((item) => item.totalClp > 0)
    .sort((a, b) => b.totalClp - a.totalClp)
    .map((item) => {
      const share = `${Math.round((item.totalClp / totalClp) * 100)}%`;
      return {
        key: item.category,
        label: CATEGORY_META[item.category].label,
        detail: share,
        value: item.totalClp,
        valueLabel: formatClp(item.totalClp),
        tooltipRows: [
          { label: 'del total', value: share },
          { label: item.count === 1 ? 'gasto' : 'gastos', value: String(item.count) },
        ],
      };
    });

  return (
    <section className="nido-card p-5 sm:p-6">
      <h2 className="text-xl font-bold">En qué se va</h2>
      <p className="mt-1 text-sm text-stone-muted">
        <strong className="tabular-nums text-base font-bold text-stone-ink">{formatClp(totalClp)}</strong> del sueldo
      </p>
      <div className="mt-5">
        <RankedBars items={items} barClass="bg-pine-700" ariaLabel="Gasto por categoría" />
      </div>
    </section>
  );
}

/** Debt still owed on installment purchases: remaining cuotas × monthly amount. */
export function DebtSection({ expenses }: { expenses: Expense[] }) {
  const debts = expenses
    .flatMap((expense) => {
      const info = getInstallment(expense);
      if (!info) return [];
      const remainingCuotas = info.total - info.current;
      return [{ expense, info, remainingCuotas, remainingClp: remainingCuotas * expense.amountClp }];
    })
    .sort((a, b) => b.remainingClp - a.remainingClp);

  const totalRemaining = debts.reduce((sum, debt) => sum + debt.remainingClp, 0);

  const items = debts.map(({ expense, info, remainingCuotas, remainingClp }) => ({
    key: expense.id,
    label: expense.name,
    detail: formatEstimatedEndMonth(expense.year, expense.month, info.current, info.total),
    value: remainingClp,
    valueLabel: formatClp(remainingClp),
    tooltipRows: [
      { label: 'cuota actual', value: `${info.current} de ${info.total}` },
      { label: remainingCuotas === 1 ? 'cuota restante' : 'cuotas restantes', value: String(remainingCuotas) },
      { label: 'al mes', value: formatClp(expense.amountClp) },
    ],
  }));

  return (
    <section className="nido-card p-5 sm:p-6">
      <h2 className="text-xl font-bold">Lo que falta de las cuotas</h2>
      {debts.length === 0 ? (
        <p className="mt-3 text-sm text-stone-muted">Sin deudas en cuotas este mes.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-stone-muted">
            <strong className="tabular-nums text-base font-bold text-stone-ink">{formatClp(totalRemaining)}</strong> en{' '}
            {pluralize(debts.length, 'crédito')}, sin contar la cuota de este mes.
          </p>
          <div className="mt-5">
            <RankedBars items={items} barClass="bg-accent-500" ariaLabel="Deuda restante por crédito" />
          </div>
        </>
      )}
    </section>
  );
}
