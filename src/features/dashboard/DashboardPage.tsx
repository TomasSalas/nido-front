import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import { Alert } from '../../shared/ui/Alert';
import { EmptyState } from '../../shared/ui/EmptyState';
import { PageHeader } from '../../shared/ui/PageHeader';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { pluralize } from '../../shared/utils/expense';
import { formatPeriodLabel, stepPeriod } from '../../shared/utils/format';
import { useExpensesStore } from '../expenses/expenses.store';
import { BalanceBand } from './BalanceBand';
import { CategorySection, DebtSection } from './InsightSections';
import { PendingSummary } from './PendingSummary';

/**
 * Read-only monthly overview. Every change (paying, adding, copying) happens
 * in the expenses ledger; this page only links there.
 */
export function DashboardPage() {
  const period = useExpensesStore((s) => s.period);
  const expenses = useExpensesStore((s) => s.expenses);
  const summary = useExpensesStore((s) => s.summary);
  const isLoading = useExpensesStore((s) => s.isLoading);
  const error = useExpensesStore((s) => s.error);
  const fetchPeriod = useExpensesStore((s) => s.fetchPeriod);
  const navigateMonth = useExpensesStore((s) => s.navigateMonth);
  const setPeriod = useExpensesStore((s) => s.setPeriod);

  // Month navigation fetches through the store; only load once on mount here.
  useEffect(() => {
    void fetchPeriod();
  }, [fetchPeriod]);

  const hasExpenses = expenses.length > 0;

  return (
    <div className="space-y-8">
      <PageHeader>
        <MonthNavigator period={period} onNavigate={navigateMonth} onSelectPeriod={setPeriod} />
      </PageHeader>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {isLoading && !hasExpenses ? (
        <SkeletonRows count={3} rowClassName="h-28" />
      ) : error && !hasExpenses ? null : !hasExpenses ? (
        <>
          <BalanceBand summary={summary} />
          <section className="nido-card">
            <EmptyState
              icon={CalendarClock}
              title={`Aún no hay gastos en ${formatPeriodLabel(period).toLowerCase()}`}
              description={
                summary.previousMonthCount > 0
                  ? `En ${formatPeriodLabel(stepPeriod(period, -1)).toLowerCase()} hubo ${pluralize(summary.previousMonthCount, 'gasto')}. Puedes copiarlos desde Gastos y las cuotas avanzan solas.`
                  : 'Agrega los gastos del mes en Gastos para ver aquí el resumen.'
              }
              actions={
                <Link
                  to="/gastos"
                  className="inline-flex min-h-11 items-center rounded-xl bg-pine-900 px-5 text-sm font-bold text-pine-ink hover:bg-pine-800 sm:min-h-10"
                >
                  Ir a Gastos
                </Link>
              }
            />
          </section>
        </>
      ) : (
        <>
          <BalanceBand summary={summary} />
          <div className="grid gap-4 md:grid-cols-2 md:items-start md:gap-6">
            <div className="grid gap-4 md:gap-6">
              <PendingSummary period={period} expenses={expenses} summary={summary} />
              <DebtSection expenses={expenses} />
            </div>
            <CategorySection summary={summary} />
          </div>
        </>
      )}
    </div>
  );
}
