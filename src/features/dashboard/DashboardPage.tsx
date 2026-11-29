import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Plus,
} from 'lucide-react';
import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import { MonthNavigator } from '../../shared/components/MonthNavigator';
import { CATEGORY_META, formatClp, formatPeriodLabel, stepPeriod } from '../../shared/utils/format';
import { CopyPreviousMonthModal } from '../expenses/CopyPreviousMonthModal';
import { ExpenseFormModal } from '../expenses/ExpenseFormModal';
import { useExpensesStore } from '../expenses/expenses.store';

export function DashboardPage() {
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

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingPage, setPendingPage] = useState(1);

  const PENDING_PAGE_SIZE = 10;

  useEffect(() => {
    void fetchPeriod();
    setPendingPage(1);
  }, [fetchPeriod, period.year, period.month]);

  const pendingExpenses = useMemo(
    () => expenses.filter((item) => !item.isPaid && item.amountClp > 0),
    [expenses],
  );
  const pendingTotalPages = Math.max(1, Math.ceil(pendingExpenses.length / PENDING_PAGE_SIZE));
  const safePendingPage = Math.min(pendingPage, pendingTotalPages);
  const paginatedPendingExpenses = useMemo(() => {
    const start = (safePendingPage - 1) * PENDING_PAGE_SIZE;
    return pendingExpenses.slice(start, start + PENDING_PAGE_SIZE);
  }, [pendingExpenses, safePendingPage]);

  const installmentExpenses = useMemo(
    () =>
      expenses.filter(
        (item) => item.isInstallment && item.currentInstallment && item.totalInstallments,
      ),
    [expenses],
  );

  const previousPeriodLabel = formatPeriodLabel(stepPeriod(period, -1));

  // Proportional 3-segment salary allocation (Paid / Pending / Available)
  const incomeBase = Math.max(summary.householdIncomeClp, summary.totalClp, 1);
  const paidShare = Math.min(100, (summary.paidClp / incomeBase) * 100);
  const pendingShare = Math.min(100 - paidShare, (summary.pendingClp / incomeBase) * 100);
  const committedPercent =
    summary.householdIncomeClp > 0
      ? Math.round((summary.totalClp / summary.householdIncomeClp) * 100)
      : 0;

  return (
    <div className="space-y-9">
      {/* Header & Controls */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-stone-ink">Resumen mensual</h1>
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
              onClick={() => setShowCopyModal(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-border bg-stone-surface px-4 text-sm font-semibold text-pine-900 transition-colors hover:bg-pine-50"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copiar mes anterior
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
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
            Cerrar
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

      {/* Editorial Balance Band — Single Focal Figure + 3-Segment Salary Bar */}
      <section
        aria-label="Balance del mes"
        className="border-y border-stone-border py-7"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1.5fr] lg:items-end">
          {/* Primary Focal Metric */}
          <div>
            <p className="text-sm font-medium text-stone-muted">Disponible del mes</p>
            <p
              className={`tabular-nums mt-1 font-display text-4xl font-bold tracking-tight sm:text-5xl ${
                summary.availableClp < 0 ? 'text-crimson-700' : 'text-pine-900'
              }`}
            >
              {formatClp(summary.availableClp)}
            </p>
            <p className="mt-2 text-sm text-stone-muted">
              {summary.householdIncomeClp === 0 ? (
                <>
                  Sin sueldos configurados.{' '}
                  <Link to="/hogar" className="font-semibold text-terracotta-600 underline underline-offset-4">
                    Configurar en Mi Nido
                  </Link>
                </>
              ) : summary.availableClp < 0 ? (
                'Los gastos superan el ingreso mensual del hogar.'
              ) : (
                `Comprometido el ${committedPercent}% de los ingresos del mes.`
              )}
            </p>
          </div>

          {/* Supporting Figures separated by fine hairlines */}
          <dl className="grid grid-cols-3 gap-4 border-t border-stone-border pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <dt className="flex items-center justify-between gap-1 text-xs font-medium text-stone-muted">
                <span>Ingresos</span>
                <Link
                  to="/hogar"
                  className="font-semibold text-terracotta-600 hover:underline"
                >
                  Editar
                </Link>
              </dt>
              <dd className="tabular-nums mt-1.5 font-display text-xl font-bold text-stone-ink sm:text-2xl">
                {formatClp(summary.householdIncomeClp)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-stone-muted">Comprometido</dt>
              <dd className="tabular-nums mt-1.5 font-display text-xl font-bold text-stone-ink sm:text-2xl">
                {formatClp(summary.totalClp)}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-amber-700">Pendiente</dt>
              <dd className="tabular-nums mt-1.5 font-display text-xl font-bold text-amber-700 sm:text-2xl">
                {formatClp(summary.pendingClp)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Signature 3-Segment Monthly Salary Allocation Track */}
        <div className="mt-7">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-stone-subtle"
            role="img"
            aria-label={`Pagado ${formatClp(summary.paidClp)}, pendiente ${formatClp(summary.pendingClp)}, disponible ${formatClp(Math.max(0, summary.availableClp))}`}
          >
            {paidShare > 0 ? (
              <div
                className="h-full bg-moss-700 transition-[width] duration-300"
                style={{ width: `${paidShare}%` }}
              />
            ) : null}
            {pendingShare > 0 ? (
              <div
                className="h-full bg-pine-900 transition-[width] duration-300"
                style={{ width: `${pendingShare}%` }}
              />
            ) : null}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs font-medium text-stone-muted">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-moss-700" aria-hidden="true" />
              Pagado <strong className="tabular-nums text-stone-ink">{formatClp(summary.paidClp)}</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-pine-900" aria-hidden="true" />
              Por pagar <strong className="tabular-nums text-stone-ink">{formatClp(summary.pendingClp)}</strong>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-stone-border" aria-hidden="true" />
              Disponible{' '}
              <strong className="tabular-nums text-stone-ink">
                {formatClp(Math.max(0, summary.availableClp))}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Empty Month Rollover Prompt */}
      {!isLoading && expenses.length === 0 ? (
        <section className="rounded-xl border border-dashed border-pine-900/30 bg-pine-50/60 p-8 text-center">
          <CalendarClock className="mx-auto h-8 w-8 text-pine-900" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-semibold text-stone-ink">
            Sin gastos en {formatPeriodLabel(period)}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-muted">
            {summary.previousMonthCount > 0
              ? `Hay ${summary.previousMonthCount} gastos en ${previousPeriodLabel}. Cópialos para avanzar tus cuotas automáticamente.`
              : 'Agrega tus gastos fijos, variables o créditos en cuotas.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {summary.previousMonthCount > 0 ? (
              <button
                type="button"
                onClick={() => setShowCopyModal(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-pine-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-pine-800"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copiar desde {previousPeriodLabel}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-border bg-stone-surface px-5 text-sm font-semibold text-pine-900 transition-colors hover:bg-pine-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Agregar gasto
            </button>
          </div>
        </section>
      ) : null}

      {/* Asymmetric Work Area: Crisp White Pending Ledger + Open Editorial Right Column */}
      {expenses.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          {/* Pending Bills Ledger */}
          <section className="rounded-xl border border-stone-border bg-stone-surface p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-stone-ink">Pendientes de pago</h2>
                {pendingExpenses.length > 0 ? (
                  <span className="tabular-nums rounded-md bg-pine-100 px-2 py-0.5 text-xs font-semibold text-pine-900">
                    {pendingExpenses.length}
                  </span>
                ) : null}
              </div>
              <Link
                to="/gastos"
                className="text-xs font-semibold text-terracotta-600 hover:underline underline-offset-4"
              >
                Ver listado completo
              </Link>
            </div>

            {pendingExpenses.length === 0 ? (
              <p className="mt-5 rounded-lg bg-moss-100 px-4 py-3.5 text-sm font-medium text-moss-700">
                Todo al día en {formatPeriodLabel(period)}.
              </p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-stone-subtle">
                  {paginatedPendingExpenses.map((expense) => {
                    const cat = CATEGORY_META[expense.category];
                    return (
                      <li
                        key={expense.id}
                        className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <button
                            type="button"
                            onClick={() => void togglePaid(expense)}
                            aria-label={`Marcar ${expense.name} como pagado`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-stone-border text-transparent transition-colors hover:border-moss-700 hover:bg-moss-100 hover:text-moss-700"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-stone-ink">
                              {expense.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-muted">
                              <span>{cat.label}</span>
                              {expense.isInstallment &&
                              expense.currentInstallment &&
                              expense.totalInstallments ? (
                                <span className="tabular-nums rounded bg-pine-100 px-1.5 py-0.5 text-[11px] font-semibold text-pine-900">
                                  Cuota {expense.currentInstallment}/{expense.totalInstallments}
                                </span>
                              ) : null}
                              {expense.dueDay ? (
                                <span className="tabular-nums text-[11px]">Día {expense.dueDay}</span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                        <span className="tabular-nums shrink-0 text-sm font-bold text-stone-ink">
                          {formatClp(expense.amountClp)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                {pendingTotalPages > 1 ? (
                  <nav
                    aria-label="Paginación de pendientes de pago"
                    className="mt-5 flex items-center justify-between border-t border-stone-subtle pt-4"
                  >
                    <span className="tabular-nums text-xs font-medium text-stone-muted">
                      Página {safePendingPage} de {pendingTotalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safePendingPage <= 1}
                        onClick={() => setPendingPage((p) => Math.max(1, p - 1))}
                        aria-label="Página anterior"
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-stone-border bg-stone-surface px-2.5 text-xs font-semibold text-stone-ink transition-colors hover:bg-stone-subtle disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Anterior
                      </button>
                      <button
                        type="button"
                        disabled={safePendingPage >= pendingTotalPages}
                        onClick={() => setPendingPage((p) => Math.min(pendingTotalPages, p + 1))}
                        aria-label="Página siguiente"
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-stone-border bg-stone-surface px-2.5 text-xs font-semibold text-stone-ink transition-colors hover:bg-stone-subtle disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Siguiente
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </nav>
                ) : null}
              </>
            )}
          </section>

          {/* Editorial Right Column — Open, Unboxed Sections */}
          <div className="space-y-8">
            <section>
              <div className="flex items-baseline justify-between border-b border-stone-border pb-2.5">
                <h2 className="text-lg font-semibold text-stone-ink">Cuotas en curso</h2>
                <span className="tabular-nums text-xs font-semibold text-stone-muted">
                  {formatClp(summary.installmentTotalClp)} / mes
                </span>
              </div>

              {installmentExpenses.length === 0 ? (
                <p className="mt-3 text-sm text-stone-muted">
                  Sin deudas en cuotas este mes.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {installmentExpenses.map((expense) => (
                    <li key={expense.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-stone-ink">
                          {expense.name}
                        </span>
                        <span className="tabular-nums shrink-0 text-sm font-bold text-stone-ink">
                          {formatClp(expense.amountClp)}
                        </span>
                      </div>
                      <InstallmentProgress
                        current={expense.currentInstallment!}
                        total={expense.totalInstallments!}
                        year={expense.year}
                        month={expense.month}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <div className="flex items-baseline justify-between border-b border-stone-border pb-2.5">
                <h2 className="text-lg font-semibold text-stone-ink">Por categoría</h2>
                <span className="tabular-nums text-xs font-semibold text-stone-muted">
                  {formatClp(summary.totalClp)}
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {summary.byCategory.map((item) => {
                  const meta = CATEGORY_META[item.category];
                  const share =
                    summary.totalClp > 0
                      ? Math.round((item.totalClp / summary.totalClp) * 100)
                      : 0;
                  return (
                    <li key={item.category}>
                      <div className="flex items-baseline justify-between text-xs font-semibold">
                        <span className="flex items-center gap-2 text-stone-ink">
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: meta.dotColor }}
                            aria-hidden="true"
                          />
                          {meta.label}
                        </span>
                        <span className="tabular-nums text-stone-muted">
                          {formatClp(item.totalClp)} ({share}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-subtle">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${share}%`, backgroundColor: meta.dotColor }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      ) : null}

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
        onSuccess={(count) =>
          setStatusMessage(
            `Copiados ${count} ${count === 1 ? 'gasto' : 'gastos'} a ${formatPeriodLabel(period)}.`,
          )
        }
      />
    </div>
  );
}
