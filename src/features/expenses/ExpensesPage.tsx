import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Plus, ReceiptText, Search, SearchX } from 'lucide-react';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import { Input } from '../../shared/ui/Input';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { cn } from '../../shared/utils/cn';
import { pluralize } from '../../shared/utils/expense';
import { formatPeriodLabel } from '../../shared/utils/format';
import { CopyPreviousMonthModal } from './CopyPreviousMonthModal';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';
import { ExpenseFormModal } from './ExpenseFormModal';
import { ExpenseTable } from './ExpenseTable';
import { useExpensesStore } from './expenses.store';
import { selectVisibleExpenses, type StatusFilter } from './expenses.selectors';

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
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchPeriod();
  }, [fetchPeriod]);

  const visibleExpenses = useMemo(
    () => selectVisibleExpenses(expenses, filter, query),
    [expenses, filter, query],
  );

  function openForm(expense: Expense | null) {
    setEditingExpense(expense);
    setFormOpen(true);
  }

  const periodLabel = formatPeriodLabel(period);
  const isMonthEmpty = expenses.length === 0;

  return (
    <div className="space-y-6">
      {/* Phone: month, then search beside "new", then filters. Wider: month and actions, then search and filters. */}
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:flex-wrap sm:gap-x-2.5 sm:gap-y-5">
        <div className="col-span-2 sm:mr-auto">
          <MonthNavigator period={period} onNavigate={navigateMonth} onSelectPeriod={setPeriod} />
        </div>

        {summary.previousMonthCount > 0 ? (
          <Button
            variant="secondary"
            onClick={() => setCopyOpen(true)}
            className="col-span-2 sm:px-4"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copiar mes anterior
          </Button>
        ) : null}

        <search className="sm:order-2 sm:min-w-0 sm:max-w-xs sm:flex-1">
          <label htmlFor="expense-search" className="sr-only">
            Buscar gasto por nombre, categoría o N° de cliente
          </label>
          <Input
            id="expense-search"
            type="search"
            iconLeft={<Search className="h-4 w-4" />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            autoCorrect="off"
            spellCheck={false}
            placeholder="Buscar gasto"
            className="min-h-11 rounded-md text-sm sm:min-h-10 [&::-webkit-search-cancel-button]:hidden"
          />
        </search>

        <Button onClick={() => openForm(null)} className="px-4">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nuevo gasto
        </Button>

        {/* Starts the second row on wide screens. */}
        <span className="hidden sm:order-1 sm:block sm:basis-full sm:-mb-5" aria-hidden="true" />

        <div
          role="group"
          aria-label="Filtrar gastos"
          className="col-span-2 grid grid-cols-4 divide-x divide-stone-border overflow-hidden rounded-md border border-stone-border bg-stone-surface sm:order-3 sm:ml-auto sm:flex"
        >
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
                  'flex min-h-12 flex-col items-center justify-center text-xs font-semibold transition-colors focus-visible:-outline-offset-2 sm:min-h-[2.375rem] sm:flex-row sm:gap-1.5 sm:px-3.5 sm:text-[13px]',
                  isActive ? 'bg-stone-ink text-pine-ink' : 'text-stone-ink hover:bg-stone-subtle',
                )}
              >
                {option.label}
                <span className={cn('tabular-nums font-medium', isActive ? 'text-pine-200' : 'text-stone-muted')}>
                  {countForFilter(option.id, expenses.length, summary)}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {statusMessage ? (
        <Alert tone="success" onDismiss={() => setStatusMessage(null)}>
          {statusMessage}
        </Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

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
            onTogglePaid={(expense) => void togglePaid(expense)}
            onEdit={openForm}
          />
        )}
      </section>

      <ExpenseFormModal
        open={formOpen}
        period={period}
        editingExpense={editingExpense}
        onClose={() => setFormOpen(false)}
        onDelete={(expense) => {
          // Close the form first: dialogs never stack.
          setFormOpen(false);
          setDeletingExpense(expense);
        }}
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
