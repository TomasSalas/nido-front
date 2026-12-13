import { useEffect, useState } from 'react';
import { CalendarClock, Copy, Plus } from 'lucide-react';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import { PageHeader } from '../../shared/ui/PageHeader';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { pluralize } from '../../shared/utils/expense';
import { formatPeriodLabel, stepPeriod } from '../../shared/utils/format';
import { CopyPreviousMonthModal } from '../expenses/CopyPreviousMonthModal';
import { ExpenseFormModal } from '../expenses/ExpenseFormModal';
import { MonthActions } from '../expenses/MonthActions';
import { useExpensesStore } from '../expenses/expenses.store';
import { BalanceBand } from './BalanceBand';
import { InsightsColumn } from './InsightsColumn';
import { PendingList } from './PendingList';

export function DashboardPage() {
  const period = useExpensesStore((s) => s.period);
  const expenses = useExpensesStore((s) => s.expenses);
  const summary = useExpensesStore((s) => s.summary);
  const isLoading = useExpensesStore((s) => s.isLoading);
  const error = useExpensesStore((s) => s.error);
  const fetchPeriod = useExpensesStore((s) => s.fetchPeriod);
  const navigateMonth = useExpensesStore((s) => s.navigateMonth);
  const setPeriod = useExpensesStore((s) => s.setPeriod);
  const togglePaid = useExpensesStore((s) => s.togglePaid);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Month navigation fetches through the store; only load once on mount here.
  useEffect(() => {
    void fetchPeriod();
  }, [fetchPeriod]);

  const periodLabel = formatPeriodLabel(period);
  const previousPeriodLabel = formatPeriodLabel(stepPeriod(period, -1));
  const canCopyPrevious = summary.previousMonthCount > 0;
  const hasExpenses = expenses.length > 0;

  return (
    <div className="space-y-8">
      <PageHeader
        actions={
          <MonthActions
            canCopyPrevious={canCopyPrevious}
            onCopyPrevious={() => setShowCopyModal(true)}
            onCreate={() => setShowAddModal(true)}
          />
        }
      >
        <MonthNavigator period={period} onNavigate={navigateMonth} onSelectPeriod={setPeriod} />
      </PageHeader>

      {statusMessage ? (
        <Alert tone="success" onDismiss={() => setStatusMessage(null)}>
          {statusMessage}
        </Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      <BalanceBand summary={summary} />

      {isLoading && !hasExpenses ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
          <SkeletonRows count={4} className="nido-card p-6" rowClassName="h-11" />
          <SkeletonRows count={4} rowClassName="h-10" />
        </div>
      ) : !hasExpenses ? (
        <section className="nido-card">
          <EmptyState
            icon={CalendarClock}
            title={`Sin gastos en ${periodLabel}`}
            description={
              canCopyPrevious
                ? `Hay ${pluralize(summary.previousMonthCount, 'gasto')} en ${previousPeriodLabel}. Cópialos para avanzar tus cuotas automáticamente.`
                : 'Agrega tus gastos fijos, variables o créditos en cuotas.'
            }
            actions={
              <>
                {canCopyPrevious ? (
                  <Button onClick={() => setShowCopyModal(true)} className="px-5">
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copiar desde {previousPeriodLabel}
                  </Button>
                ) : null}
                <Button variant="secondary" onClick={() => setShowAddModal(true)} className="px-5">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Agregar gasto
                </Button>
              </>
            }
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-8 border-t border-stone-border pt-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12 lg:items-start">
          <PendingList period={period} expenses={expenses} onTogglePaid={(e) => void togglePaid(e)} />
          <InsightsColumn expenses={expenses} summary={summary} />
        </div>
      )}

      <ExpenseFormModal
        open={showAddModal}
        period={period}
        editingExpense={null}
        onClose={() => setShowAddModal(false)}
      />

      <CopyPreviousMonthModal
        open={showCopyModal}
        period={period}
        onClose={() => setShowCopyModal(false)}
        onSuccess={(count) => setStatusMessage(`Copiados ${pluralize(count, 'gasto')} a ${periodLabel}.`)}
      />
    </div>
  );
}
