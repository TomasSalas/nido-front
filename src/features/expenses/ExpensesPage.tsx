import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Plus, ReceiptText, Search, SearchX } from 'lucide-react';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import type { Expense, MonthlySummary } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import { Input } from '../../shared/ui/Input';
import { SegmentedControl } from '../../shared/ui/SegmentedControl';
import { LedgerSkeleton } from '../../shared/ui/PageSkeletons';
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
    <div className="space-y-6 max-sm:pb-16">
      {/* Phone: month, search, filters. Wider: month and actions, then search and filters. */}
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

        <search className="col-span-2 sm:order-2 sm:min-w-0 sm:max-w-xs sm:flex-1">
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
            className="min-h-11 border-transparent text-sm sm:min-h-10 [&::-webkit-search-cancel-button]:hidden"
          />
        </search>

        <div className="hidden desktop:block">
          <Button onClick={() => openForm(null)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo gasto
          </Button>
        </div>

        {/* Starts the second row on wide screens. */}
        <span className="hidden sm:order-1 sm:block sm:basis-full sm:-mb-5" aria-hidden="true" />

        <SegmentedControl
          label="Filtrar gastos"
          className="col-span-2 sm:order-3 sm:ml-auto"
          value={filter}
          options={FILTER_OPTIONS.map(({ id, label }) => ({
            value: id,
            label,
            count: isLoading && isMonthEmpty ? null : countForFilter(id, expenses.length, summary),
          }))}
          onChange={(next) => {
            const param = FILTER_OPTIONS.find((option) => option.id === next)?.param;
            setSearchParams(param ? { estado: param } : {}, { replace: true });
          }}
        />
      </header>

      {statusMessage ? (
        <Alert tone="success" onDismiss={() => setStatusMessage(null)}>
          {statusMessage}
        </Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      <section className="nido-card overflow-hidden">
        {error && isMonthEmpty ? null : isLoading && isMonthEmpty ? (
          <LedgerSkeleton />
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

      {/* Touch devices: the main action floats within thumb reach, above the tab bar. */}
      <button
        type="button"
        onClick={() => openForm(null)}
        aria-label="Nuevo gasto"
        className="nido-glass-ink fixed right-4 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4.75rem)] z-20 flex h-14 w-14 items-center justify-center rounded-full text-pine-ink transition-[scale] duration-150 active:scale-95 sm:right-6 sm:bottom-[max(0.75rem,env(safe-area-inset-bottom))] desktop:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </button>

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
