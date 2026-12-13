import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ReceiptText, Search, SearchX } from 'lucide-react';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { EmptyState } from '../../shared/ui/EmptyState';
import { PageHeader } from '../../shared/ui/PageHeader';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { cn } from '../../shared/utils/cn';
import { pluralize } from '../../shared/utils/expense';
import { formatPeriodLabel } from '../../shared/utils/format';
import { CopyPreviousMonthModal } from './CopyPreviousMonthModal';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';
import { ExpenseFormModal } from './ExpenseFormModal';
import { ExpenseTable } from './ExpenseTable';
import { MonthActions } from './MonthActions';
import { useExpensesStore } from './expenses.store';
import {
  nextSort,
  selectVisibleExpenses,
  type SortColumn,
  type SortState,
  type StatusFilter,
} from './expenses.selectors';

const FILTER_OPTIONS: { id: StatusFilter; label: string; param: string | null }[] = [
  { id: 'all', label: 'Todos', param: null },
  { id: 'pending', label: 'Pendientes', param: 'pendientes' },
  { id: 'paid', label: 'Pagados', param: 'pagados' },
  { id: 'installments', label: 'En cuotas', param: 'cuotas' },
];

/** Reads `?estado=` so other pages can deep-link into a filtered ledger. */
function filterFromParam(param: string | null): StatusFilter {
  return FILTER_OPTIONS.find((option) => option.param === param)?.id ?? 'all';
}

const SORT_LABELS: Record<SortColumn, string> = {
  name: 'Gasto',
  status: 'Estado',
  dueDay: 'Vence',
  amountClp: 'Monto',
};

function countForFilter(filter: StatusFilter, total: number, summary: MonthlySummary): number {
  switch (filter) {
    case 'all':
      return total;
    case 'pending':
      return summary.pendingCount;
    case 'paid':
      return summary.paidCount;
    case 'installments':
      return summary.installmentCount;
  }
}

function PaymentProgress({ summary }: { summary: MonthlySummary }) {
  const percent = Math.round((summary.paidCount / summary.totalCount) * 100);
  return (
    <div className="mt-4 max-w-sm">
      <p className="text-sm text-stone-muted">
        <strong className="tabular-nums font-bold text-stone-ink">
          {summary.paidCount} de {summary.totalCount}
        </strong>{' '}
        pagados este mes
      </p>
      <div
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-subtle"
        role="progressbar"
        aria-valuenow={summary.paidCount}
        aria-valuemin={0}
        aria-valuemax={summary.totalCount}
        aria-label="Gastos pagados"
      >
        <div className="h-full rounded-full bg-moss-700 transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function ExpensesPage() {
  const period = useExpensesStore((s) => s.period);
  const expenses = useExpensesStore((s) => s.expenses);
  const summary = useExpensesStore((s) => s.summary);
  const isLoading = useExpensesStore((s) => s.isLoading);
  const error = useExpensesStore((s) => s.error);
  const fetchPeriod = useExpensesStore((s) => s.fetchPeriod);
  const navigateMonth = useExpensesStore((s) => s.navigateMonth);
  const setPeriod = useExpensesStore((s) => s.setPeriod);
  const togglePaid = useExpensesStore((s) => s.togglePaid);

  const [query, setQuery] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = filterFromParam(searchParams.get('estado'));
  const [sort, setSort] = useState<SortState>({ column: 'amountClp', direction: 'descending' });
  const [sortAnnouncement, setSortAnnouncement] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchPeriod();
  }, [fetchPeriod]);

  const visibleExpenses = useMemo(
    () => selectVisibleExpenses(expenses, filter, query, sort),
    [expenses, filter, query, sort],
  );

  function handleSort(column: SortColumn) {
    const next = nextSort(sort, column);
    setSort(next);
    setSortAnnouncement(
      `Ordenado por ${SORT_LABELS[column]}, ${next.direction === 'ascending' ? 'ascendente' : 'descendente'}, ${pluralize(visibleExpenses.length, 'gasto')}`,
    );
  }

  function openForm(expense: Expense | null) {
    setEditingExpense(expense);
    setFormOpen(true);
  }

  const periodLabel = formatPeriodLabel(period);
  const isMonthEmpty = expenses.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <MonthActions
            canCopyPrevious={summary.previousMonthCount > 0}
            onCopyPrevious={() => setCopyOpen(true)}
            onCreate={() => openForm(null)}
          />
        }
      >
        <MonthNavigator period={period} onNavigate={navigateMonth} onSelectPeriod={setPeriod} />
        {summary.totalCount > 0 ? <PaymentProgress summary={summary} /> : null}
      </PageHeader>

      {statusMessage ? (
        <Alert tone="success" onDismiss={() => setStatusMessage(null)}>
          {statusMessage}
        </Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      <search className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="expense-search" className="sr-only">
            Buscar gasto por nombre o categoría
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted"
            aria-hidden="true"
          />
          <input
            id="expense-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoCorrect="off"
            spellCheck={false}
            placeholder="Buscar crédito, arriendo, luz..."
            className="nido-input min-h-10 rounded-full pl-10 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar gastos">
          {FILTER_OPTIONS.map((option) => {
            const isActive = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  setSearchParams(option.param ? { estado: option.param } : {}, { replace: true })
                }
                className={cn(
                  'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors',
                  isActive
                    ? 'border-stone-ink bg-stone-ink text-pine-ink'
                    : 'border-stone-border text-stone-muted hover:border-stone-ink hover:text-stone-ink',
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cn(
                    'tabular-nums text-xs font-medium',
                    isActive ? 'text-pine-200' : 'text-stone-muted',
                  )}
                >
                  {countForFilter(option.id, expenses.length, summary)}
                </span>
              </button>
            );
          })}
        </div>
      </search>

      <p role="status" className="sr-only">
        {sortAnnouncement}
      </p>

      <section className="nido-card overflow-hidden">
        {isLoading && isMonthEmpty ? (
          <SkeletonRows className="p-6" />
        ) : visibleExpenses.length === 0 ? (
          <EmptyState
            icon={isMonthEmpty ? ReceiptText : SearchX}
            title={
              isMonthEmpty ? `Sin gastos registrados en ${periodLabel}` : 'Ningún gasto coincide con ese filtro'
            }
            description={
              isMonthEmpty && summary.previousMonthCount > 0
                ? 'Usa "Copiar mes anterior" para traer tus gastos y avanzar cuotas automáticamente.'
                : 'Agrega un gasto nuevo o prueba con otro filtro de búsqueda.'
            }
          />
        ) : (
          <ExpenseTable
            period={period}
            expenses={visibleExpenses}
            sort={sort}
            onSort={handleSort}
            onTogglePaid={(expense) => void togglePaid(expense)}
            onEdit={openForm}
            onDelete={setDeletingExpense}
          />
        )}
      </section>

      <ExpenseFormModal
        open={formOpen}
        period={period}
        editingExpense={editingExpense}
        onClose={() => setFormOpen(false)}
      />

      <CopyPreviousMonthModal
        open={copyOpen}
        period={period}
        onClose={() => setCopyOpen(false)}
        onSuccess={(count) =>
          setStatusMessage(`Se copiaron ${pluralize(count, 'gasto')} a ${periodLabel}.`)
        }
      />

      <DeleteExpenseDialog expense={deletingExpense} onClose={() => setDeletingExpense(null)} />
    </div>
  );
}
