import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import type { Expense } from '../../shared/types/domain';
import {
  CATEGORY_META,
  formatClp,
  formatPeriodLabel,
  getCurrentPeriod,
} from '../../shared/utils/format';
import { CopyPreviousMonthModal } from './CopyPreviousMonthModal';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';
import { ExpenseFormModal } from './ExpenseFormModal';
import { useExpensesStore } from './expenses.store';

type StatusFilter = 'all' | 'pending' | 'paid' | 'installments';
type SortColumn = 'name' | 'status' | 'dueDay' | 'amountClp';
type SortDirection = 'ascending' | 'descending';

const FILTER_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'paid', label: 'Pagados' },
  { id: 'installments', label: 'En cuotas' },
];

const SORT_LABELS: Record<SortColumn, string> = {
  name: 'Gasto',
  status: 'Estado',
  dueDay: 'Vence',
  amountClp: 'Monto',
};

const esCollator = new Intl.Collator('es-CL', {
  numeric: true,
  sensitivity: 'base',
});

export function ExpensesPage() {
  const {
    period,
    expenses,
    summary,
    isLoading,
    error,
    fetchPeriod,
    navigateMonth,
    setPeriod,
    togglePaid,
  } = useExpensesStore();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [sortCol, setSortCol] = useState<SortColumn>('amountClp');
  const [sortDir, setSortDir] = useState<SortDirection>('descending');
  const [sortAnnouncement, setSortAnnouncement] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    void fetchPeriod();
  }, [fetchPeriod]);

  const currentPeriod = getCurrentPeriod();
  const todayDay = new Date().getDate();
  const isCurrentPeriod =
    period.year === currentPeriod.year && period.month === currentPeriod.month;

  const filteredAndSortedExpenses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = expenses.filter((item) => {
      if (filter === 'pending' && item.isPaid) return false;
      if (filter === 'paid' && !item.isPaid) return false;
      if (filter === 'installments' && !item.isInstallment) return false;
      if (!normalized) return true;
      const categoryLabel = CATEGORY_META[item.category].label.toLowerCase();
      return (
        item.name.toLowerCase().includes(normalized) ||
        categoryLabel.includes(normalized) ||
        (item.notes?.toLowerCase().includes(normalized) ?? false)
      );
    });

    const factor = sortDir === 'ascending' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortCol) {
        case 'name':
          return factor * esCollator.compare(a.name, b.name);
        case 'status':
          return factor * (Number(a.isPaid) - Number(b.isPaid));
        case 'dueDay': {
          const dayA = a.dueDay ?? 99;
          const dayB = b.dueDay ?? 99;
          return factor * (dayA - dayB);
        }
        case 'amountClp':
          return factor * (a.amountClp - b.amountClp);
      }
    });
  }, [expenses, filter, query, sortCol, sortDir]);

  const filteredTotals = useMemo(() => {
    let total = 0;
    let paid = 0;
    let pending = 0;
    for (const item of filteredAndSortedExpenses) {
      total += item.amountClp;
      if (item.isPaid) paid += item.amountClp;
      else pending += item.amountClp;
    }
    return { total, paid, pending };
  }, [filteredAndSortedExpenses]);

  function handleSort(column: SortColumn) {
    const nextDir: SortDirection =
      sortCol === column && sortDir === 'ascending' ? 'descending' : 'ascending';
    setSortCol(column);
    setSortDir(nextDir);
    setSortAnnouncement(
      `Ordenado por ${SORT_LABELS[column]}, ${nextDir === 'ascending' ? 'ascendente' : 'descendente'}, ${filteredAndSortedExpenses.length} gastos`,
    );
  }

  function openCreate() {
    setEditingExpense(null);
    setFormOpen(true);
  }

  function openEdit(expense: Expense) {
    setEditingExpense(expense);
    setFormOpen(true);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-stone-ink">Gastos del mes</h1>
          <div className="mt-3">
            <MonthNavigator
              period={period}
              onNavigate={navigateMonth}
              onSelectPeriod={setPeriod}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {summary.previousMonthCount > 0 ? (
            <button
              type="button"
              onClick={() => setCopyOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-pine-900/25 bg-stone-surface px-4 text-sm font-semibold text-pine-900 transition-colors hover:bg-pine-50"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copiar mes anterior
            </button>
          ) : null}

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pine-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-pine-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nuevo gasto
          </button>
        </div>
      </header>

      {statusMessage ? (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-moss-700/25 bg-moss-100 px-4 py-3 text-sm font-medium text-moss-700"
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-bold underline underline-offset-2"
          >
            Ocultar
          </button>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-crimson-700/25 bg-crimson-100 px-4 py-3 text-sm font-medium text-crimson-700"
        >
          {error}
        </div>
      ) : null}

      {/* Semantic <search> landmark for filtering & searching */}
      <search className="flex flex-col gap-3 rounded-2xl border border-stone-border bg-stone-surface p-3.5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <label htmlFor="expense-search" className="sr-only">
            Buscar gasto por nombre o categoría
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted"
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
            className="min-h-10 w-full rounded-xl border border-stone-border bg-stone-ground/60 pl-9 pr-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar gastos">
          {FILTER_OPTIONS.map((opt) => {
            const count =
              opt.id === 'all'
                ? expenses.length
                : opt.id === 'pending'
                  ? summary.pendingCount
                  : opt.id === 'paid'
                    ? summary.paidCount
                    : summary.installmentCount;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={filter === opt.id}
                onClick={() => setFilter(opt.id)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  filter === opt.id
                    ? 'bg-pine-900 text-white'
                    : 'bg-stone-subtle text-stone-muted hover:text-stone-ink'
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] ${
                    filter === opt.id
                      ? 'bg-white/15 text-white'
                      : 'bg-stone-surface text-stone-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </search>

      {/* Screen-reader sort announcement */}
      <p role="status" className="sr-only">
        {sortAnnouncement}
      </p>

      {/* Responsive & Sortable Semantic Table */}
      <section className="overflow-hidden rounded-2xl border border-stone-border bg-stone-surface shadow-xs">
        {isLoading ? (
          <div className="space-y-3 p-6">
            <div className="h-12 animate-pulse rounded-xl bg-stone-subtle" />
            <div className="h-12 animate-pulse rounded-xl bg-stone-subtle" />
            <div className="h-12 animate-pulse rounded-xl bg-stone-subtle" />
          </div>
        ) : filteredAndSortedExpenses.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-stone-ink">
              {expenses.length === 0
                ? `Sin gastos registrados en ${formatPeriodLabel(period)}`
                : 'Ningún gasto coincide con ese filtro'}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-muted">
              {expenses.length === 0 && summary.previousMonthCount > 0
                ? 'Usa "Copiar mes anterior" para traer tus gastos y avanzar cuotas automáticamente.'
                : 'Agrega un gasto nuevo o prueba con otro filtro de búsqueda.'}
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="expenses-table-caption"
            className="nido-table-wrapper"
          >
            <table className="nido-table text-left text-sm">
              <caption id="expenses-table-caption" className="sr-only">
                Listado de gastos de {formatPeriodLabel(period)}
              </caption>
              <thead className="bg-stone-ground text-xs font-semibold text-stone-muted">
                <tr>
                  <th
                    scope="col"
                    aria-sort={sortCol === 'name' ? sortDir : undefined}
                  >
                    <button type="button" onClick={() => handleSort('name')}>
                      <span>Gasto</span>
                      <ArrowUp className="nido-sort-icon h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === 'status' ? sortDir : undefined}
                  >
                    <button type="button" onClick={() => handleSort('status')}>
                      <span>Estado</span>
                      <ArrowUp className="nido-sort-icon h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Categoría
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Cuota
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === 'dueDay' ? sortDir : undefined}
                  >
                    <button type="button" onClick={() => handleSort('dueDay')}>
                      <span>Vence</span>
                      <ArrowUp className="nido-sort-icon h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === 'amountClp' ? sortDir : undefined}
                    className="text-right"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('amountClp')}
                      className="justify-end"
                    >
                      <span>Monto</span>
                      <ArrowUp className="nido-sort-icon h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="px-5 py-3 text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-subtle/90">
                {filteredAndSortedExpenses.map((expense) => {
                  const cat = CATEGORY_META[expense.category];
                  const isDueSoon =
                    isCurrentPeriod &&
                    !expense.isPaid &&
                    expense.dueDay !== null &&
                    expense.dueDay <= todayDay + 3;

                  return (
                    <tr
                      key={expense.id}
                      className={`group transition-colors even:bg-stone-ground/25 hover:bg-pine-50/55 ${
                        expense.isPaid ? 'bg-stone-ground/35' : ''
                      }`}
                    >
                      <th scope="row" className="px-5 py-4 font-normal text-stone-ink">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => void togglePaid(expense)}
                            aria-pressed={expense.isPaid}
                            aria-label={
                              expense.isPaid
                                ? `Marcar ${expense.name} como pendiente`
                                : `Marcar ${expense.name} como pagado`
                            }
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              expense.isPaid
                                ? 'border-moss-700 bg-moss-700 text-white'
                                : 'border-stone-border bg-stone-surface text-transparent hover:border-moss-700 hover:bg-moss-100 hover:text-moss-700'
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                          </button>
                          <div className="min-w-0">
                            <span
                              className={`block font-semibold leading-snug ${
                                expense.isPaid ? 'text-stone-muted' : 'text-stone-ink'
                              }`}
                            >
                              {expense.name}
                            </span>
                            {expense.notes ? (
                              <p className="mt-0.5 max-w-xs truncate text-xs text-stone-muted">
                                {expense.notes}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </th>

                      <td data-label="status" className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => void togglePaid(expense)}
                          className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-opacity hover:opacity-85 ${
                            expense.isPaid
                              ? 'bg-moss-100 text-moss-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              expense.isPaid ? 'bg-moss-700' : 'bg-amber-700'
                            }`}
                            aria-hidden="true"
                          />
                          {expense.isPaid ? 'Pagado' : 'Pendiente'}
                        </button>
                      </td>

                      <td data-label="category" className="px-4 py-4">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold"
                          style={{ backgroundColor: cat.badgeBg, color: cat.badgeText }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: cat.dotColor }}
                            aria-hidden="true"
                          />
                          {cat.label}
                        </span>
                      </td>

                      <td data-label="installment" className="px-4 py-4">
                        {expense.isInstallment &&
                        expense.currentInstallment &&
                        expense.totalInstallments ? (
                          <InstallmentProgress
                            current={expense.currentInstallment}
                            total={expense.totalInstallments}
                            year={expense.year}
                            month={expense.month}
                            compact
                          />
                        ) : (
                          <span className="inline-block rounded-md bg-stone-subtle px-2 py-0.5 text-xs font-medium text-stone-muted">
                            Fijo mensual
                          </span>
                        )}
                      </td>

                      <td data-label="due" className="tabular-nums px-4 py-4 text-xs">
                        {expense.dueDay ? (
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 font-semibold ${
                              isDueSoon
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-stone-subtle/80 text-stone-muted'
                            }`}
                          >
                            Día {expense.dueDay}
                          </span>
                        ) : (
                          <span className="text-stone-muted">—</span>
                        )}
                      </td>

                      <td
                        data-label="amount"
                        className={`tabular-nums px-4 py-4 text-right text-[15px] font-bold ${
                          expense.isPaid ? 'text-stone-muted' : 'text-stone-ink'
                        }`}
                      >
                        {formatClp(expense.amountClp)}
                      </td>

                      <td data-label="actions" className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(expense)}
                            aria-label={`Editar ${expense.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-muted transition-colors hover:bg-stone-subtle hover:text-stone-ink"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingExpense(expense)}
                            aria-label={`Eliminar ${expense.name}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-muted transition-colors hover:bg-crimson-100 hover:text-crimson-700"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t border-stone-border bg-stone-ground/80 text-xs font-semibold">
                <tr>
                  <td colSpan={5} className="px-5 py-3.5 text-stone-muted">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <span>
                        {filteredAndSortedExpenses.length}{' '}
                        {filteredAndSortedExpenses.length === 1 ? 'gasto' : 'gastos'}
                      </span>
                      <span className="tabular-nums text-moss-700">
                        Pagado: {formatClp(filteredTotals.paid)}
                      </span>
                      <span className="tabular-nums text-amber-700">
                        Pendiente: {formatClp(filteredTotals.pending)}
                      </span>
                    </div>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-right text-base font-bold text-stone-ink">
                    {formatClp(filteredTotals.total)}
                  </td>
                  <td className="px-5 py-3.5" />
                </tr>
              </tfoot>
            </table>
          </div>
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
          setStatusMessage(
            `Se copiaron ${count} ${count === 1 ? 'gasto' : 'gastos'} a ${formatPeriodLabel(period)}.`,
          )
        }
      />

      <DeleteExpenseDialog
        expense={deletingExpense}
        onClose={() => setDeletingExpense(null)}
      />
    </div>
  );
}
