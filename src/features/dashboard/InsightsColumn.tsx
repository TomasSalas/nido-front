import type { ReactNode } from 'react';
import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { getInstallment } from '../../shared/utils/expense';
import { CATEGORY_META, formatClp } from '../../shared/utils/format';

function SectionTitle({ title, aside }: { title: string; aside: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-xl font-bold text-stone-ink">{title}</h2>
      <span className="tabular-nums text-sm text-stone-muted">{aside}</span>
    </div>
  );
}

function InstallmentsSection({ expenses, monthlyTotal }: { expenses: Expense[]; monthlyTotal: number }) {
  const installments = expenses.flatMap((expense) => {
    const info = getInstallment(expense);
    return info ? [{ expense, info }] : [];
  });

  return (
    <section>
      <SectionTitle title="Cuotas en curso" aside={`${formatClp(monthlyTotal)} / mes`} />
      {installments.length === 0 ? (
        <p className="mt-3 text-sm text-stone-muted">Sin deudas en cuotas este mes.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {installments.map(({ expense, info }) => (
            <li key={expense.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-stone-ink">{expense.name}</span>
                <span className="tabular-nums shrink-0 text-sm font-bold text-stone-ink">
                  {formatClp(expense.amountClp)}
                </span>
              </div>
              <InstallmentProgress
                current={info.current}
                total={info.total}
                year={expense.year}
                month={expense.month}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CategorySection({ summary }: { summary: MonthlySummary }) {
  return (
    <section>
      <SectionTitle title="Por categoría" aside={formatClp(summary.totalClp)} />
      <ul className="mt-4 space-y-3.5">
        {summary.byCategory.map((item) => {
          const meta = CATEGORY_META[item.category];
          const share = summary.totalClp > 0 ? Math.round((item.totalClp / summary.totalClp) * 100) : 0;
          return (
            <li key={item.category}>
              <div className="flex items-baseline justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-stone-ink">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-[2px]"
                    style={{ backgroundColor: meta.dotColor }}
                    aria-hidden="true"
                  />
                  {meta.label}
                </span>
                <span className="tabular-nums text-stone-muted">
                  {formatClp(item.totalClp)} <span className="ml-1 text-stone-muted/80">{share}%</span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-subtle">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${share}%`, backgroundColor: meta.dotColor }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function InsightsColumn({ expenses, summary }: { expenses: Expense[]; summary: MonthlySummary }) {
  return (
    <div className="space-y-10">
      <InstallmentsSection expenses={expenses} monthlyTotal={summary.installmentTotalClp} />
      <CategorySection summary={summary} />
    </div>
  );
}
