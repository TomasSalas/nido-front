import type { ReactNode } from 'react';
import { DonutChart, type DonutSlice } from '../../shared/charts/DonutChart';
import { RankedBars } from '../../shared/charts/RankedBars';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { getInstallment, pluralize } from '../../shared/utils/expense';
import { CATEGORY_META, formatClp, formatEstimatedEndMonth } from '../../shared/utils/format';

export function SectionTitle({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-xl font-bold text-stone-ink">{title}</h2>
      {aside ? <span className="tabular-nums text-sm text-stone-muted">{aside}</span> : null}
    </div>
  );
}

/**
 * Categorical slots checked with the dataviz palette validator on a white surface:
 * adjacent pairs pass color-blind and normal-vision separation. Mustard is below
 * 3:1 contrast, so the legend always prints each name and amount.
 */
const SLICE_COLORS = ['#2f8a62', '#c99312', '#a84a78', '#3d78b8', '#d0654f'];
const OTHER_COLOR = '#b9c1ba';

/** Where the salary goes (what savings pay is left out): the top five categories plus "Otras" in a donut. */
export function CategorySection({ summary }: { summary: MonthlySummary }) {
  const totalClp = summary.totalClp - summary.fromSavingsClp;
  const top = summary.byCategory.slice(0, SLICE_COLORS.length);
  const rest = summary.byCategory.slice(SLICE_COLORS.length);
  const restTotal = rest.reduce((sum, item) => sum + item.totalClp, 0);
  const share = (value: number) =>
    totalClp > 0 ? `${Math.round((value / totalClp) * 100)}%` : '0%';

  const slices: DonutSlice[] = top.map((item, index) => ({
    key: item.category,
    label: CATEGORY_META[item.category].label,
    value: item.totalClp,
    color: SLICE_COLORS[index] ?? OTHER_COLOR,
    valueLabel: formatClp(item.totalClp),
    detail: share(item.totalClp),
  }));
  if (restTotal > 0) {
    slices.push({
      key: 'otras',
      label: `Otras (${rest.map((item) => CATEGORY_META[item.category].label.toLowerCase()).join(', ')})`,
      value: restTotal,
      color: OTHER_COLOR,
      valueLabel: formatClp(restTotal),
      detail: share(restTotal),
    });
  }

  return (
    <section>
      <SectionTitle title="En qué se va" />
      <div className="mt-6">
        <DonutChart
          slices={slices}
          ariaLabel={`Gasto por categoría: ${slices.map((slice) => `${slice.label} ${slice.detail}`).join(', ')}`}
          center={
            <>
              <span className="tabular-nums text-xl font-extrabold tracking-[-0.03em]">
                {formatClp(totalClp)}
              </span>
              <span className="mt-0.5 text-xs text-stone-muted">en gastos del mes</span>
            </>
          }
        />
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
    <section>
      <SectionTitle title="Lo que falta de las cuotas" />
      {debts.length === 0 ? (
        <p className="mt-3 text-sm text-stone-muted">Sin deudas en cuotas este mes.</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-stone-muted">
            <strong className="tabular-nums text-base font-bold text-stone-ink">{formatClp(totalRemaining)}</strong> por
            pagar en {pluralize(debts.length, 'crédito')}, contando las cuotas que vienen después de este mes.
          </p>
          <div className="mt-5">
            <RankedBars items={items} barClass="bg-accent-500" ariaLabel="Deuda restante por crédito" />
          </div>
        </>
      )}
    </section>
  );
}
