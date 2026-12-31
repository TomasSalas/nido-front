import { useState } from 'react';
import { PiggyBank, Plus, Trash2 } from 'lucide-react';
import { ModalDialog } from '../../shared/components/ModalDialog';
import type { SavingsEntry, SavingsMonth, SavingsMovementType } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { Button } from '../../shared/ui/Button';
import { EmptyState } from '../../shared/ui/EmptyState';
import { PageHeader } from '../../shared/ui/PageHeader';
import { SkeletonRows } from '../../shared/ui/Skeleton';
import { cn } from '../../shared/utils/cn';
import { getErrorMessage } from '../../shared/utils/errors';
import { formatClp, formatPeriodLabel } from '../../shared/utils/format';
import { MOVEMENT_LABELS } from './savings.labels';
import { SavingsChart } from './SavingsChart';
import { SavingsMovementModal } from './SavingsMovementModal';
import { useSavings } from './useSavings';

const CHART_MONTHS = 12;
const VISIBLE_ENTRIES = 10;

function formatDelta(deltaClp: number): string {
  return `${deltaClp > 0 ? '+' : '-'}${formatClp(Math.abs(deltaClp))}`;
}

function MonthTable({ months }: { months: SavingsMonth[] }) {
  return (
    <table className="tabular-nums w-full text-sm">
      <caption className="sr-only">Ahorros por mes</caption>
      <thead className="text-xs text-stone-muted">
        <tr className="border-b border-stone-border">
          <th scope="col" className="py-2 text-left font-semibold">Mes</th>
          <th scope="col" className="py-2 text-right font-semibold">Entró</th>
          <th scope="col" className="py-2 text-right font-semibold">Salió</th>
          <th scope="col" className="py-2 text-right font-semibold">Saldo</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-stone-subtle">
        {[...months].reverse().map((month) => (
          <tr key={`${month.year}-${month.month}`}>
            <th scope="row" className="py-2.5 text-left font-medium">{formatPeriodLabel(month)}</th>
            <td className="py-2.5 text-right text-stone-muted">{formatClp(month.inClp)}</td>
            <td className="py-2.5 text-right text-stone-muted">{formatClp(month.outClp)}</td>
            <td className="py-2.5 text-right font-bold">{formatClp(month.balanceClp)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EntryRow({ entry, onDelete }: { entry: SavingsEntry; onDelete: (entry: SavingsEntry) => void }) {
  const typeLabel = MOVEMENT_LABELS[entry.type];
  const origin = entry.source === 'expense' ? 'Desde Gastos' : entry.label ? typeLabel : 'Manual';
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{entry.label ?? typeLabel}</p>
        <p className="text-xs text-stone-muted">
          {formatPeriodLabel(entry)}, {origin.toLowerCase()}
        </p>
      </div>
      <span className={cn('tabular-nums shrink-0 text-sm font-bold', entry.deltaClp > 0 && 'text-moss-700')}>
        {formatDelta(entry.deltaClp)}
      </span>
      {entry.source === 'manual' ? (
        <button
          type="button"
          onClick={() => onDelete(entry)}
          aria-label={`Eliminar ${entry.label ?? typeLabel}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-stone-muted transition-colors hover:bg-crimson-100 hover:text-crimson-700"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <span className="w-8 shrink-0" aria-hidden="true" />
      )}
    </li>
  );
}

/** Shared savings balance: how much there is, how it moved, and every entry behind it. */
export function SavingsPage() {
  const { overview, error, createMovement, deleteMovement } = useSavings();
  const [formType, setFormType] = useState<SavingsMovementType>('deposit');
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SavingsEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  function openForm(type: SavingsMovementType) {
    setFormType(type);
    setFormOpen(true);
  }

  function closeDelete() {
    setDeleting(null);
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteMovement(deleting.id);
      closeDelete();
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'No pudimos eliminar el movimiento.'));
    } finally {
      setIsDeleting(false);
    }
  }

  const months = overview?.months.slice(-CHART_MONTHS) ?? [];
  const entries = overview?.entries ?? [];
  const lastMonth = months[months.length - 1];
  const change = lastMonth ? lastMonth.inClp - lastMonth.outClp : 0;
  const hasInitial = entries.some((entry) => entry.type === 'initial');

  return (
    <div className="space-y-8">
      <PageHeader
        title="Ahorros"
        actions={
          <Button onClick={() => openForm('deposit')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Registrar movimiento
          </Button>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}

      {!overview ? (
        error ? null : <SkeletonRows count={3} rowClassName="h-16" />
      ) : entries.length === 0 ? (
        <section className="nido-card">
          <EmptyState
            icon={PiggyBank}
            title="Aún no hay ahorros registrados"
            description="Ingresa cuánto tienen hoy. Después, cada gasto de categoría Ahorro que marquen como pagado se suma solo."
            actions={<Button onClick={() => openForm('initial')}>Ingresar saldo inicial</Button>}
          />
        </section>
      ) : (
        <>
          <section aria-label="Saldo de ahorros">
            <p className="text-sm text-stone-muted">Tienen ahorrado</p>
            <p
              className={cn(
                'tabular-nums mt-1 text-[2.75rem] font-black leading-none tracking-[-0.04em] sm:text-6xl',
                overview.balanceClp < 0 && 'text-crimson-700',
              )}
            >
              {formatClp(overview.balanceClp)}
            </p>
            {lastMonth ? (
              <p className="mt-2 text-sm text-stone-muted">
                {change === 0
                  ? `Sin variación en ${formatPeriodLabel(lastMonth).toLowerCase()}.`
                  : `${formatDelta(change)} en ${formatPeriodLabel(lastMonth).toLowerCase()}.`}
              </p>
            ) : null}
            {!hasInitial ? (
              <p className="mt-2 text-sm text-stone-muted">
                ¿Ya tenían ahorros antes?{' '}
                <button
                  type="button"
                  onClick={() => openForm('initial')}
                  className="font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500"
                >
                  Ingresar saldo inicial
                </button>
              </p>
            ) : null}
          </section>

          <section className="nido-card p-6">
            <h2 className="text-xl font-bold">Cómo ha variado</h2>
            <div className="mt-6">
              {months.length > 1 ? (
                <SavingsChart months={months} />
              ) : (
                <p className="text-sm text-stone-muted">
                  El gráfico aparece cuando haya movimientos en al menos dos meses.
                </p>
              )}
            </div>
            <div className="mt-6">
              <MonthTable months={months} />
            </div>
          </section>

          <section className="nido-card p-6">
            <h2 className="text-xl font-bold">Movimientos</h2>
            <ul className="mt-3 divide-y divide-stone-subtle">
              {(showAll ? entries : entries.slice(0, VISIBLE_ENTRIES)).map((entry) => (
                <EntryRow key={`${entry.source}-${entry.id}`} entry={entry} onDelete={setDeleting} />
              ))}
            </ul>
            {entries.length > VISIBLE_ENTRIES && !showAll ? (
              <Button variant="ghost" className="mt-3" onClick={() => setShowAll(true)}>
                Ver los {entries.length} movimientos
              </Button>
            ) : null}
          </section>
        </>
      )}

      <SavingsMovementModal
        open={formOpen}
        initialType={formType}
        onClose={() => setFormOpen(false)}
        onCreate={createMovement}
      />

      <ModalDialog open={Boolean(deleting)} onClose={closeDelete} title="Eliminar movimiento">
        {deleting ? (
          <div className="space-y-5">
            {deleteError ? <Alert tone="error">{deleteError}</Alert> : null}
            <p className="text-sm">
              Se eliminará <strong>{deleting.label ?? MOVEMENT_LABELS[deleting.type]}</strong> (
              {formatDelta(deleting.deltaClp)}) y el saldo se recalculará.
            </p>
            <div className="flex items-center justify-end gap-3">
              <Button variant="secondary" autoFocus onClick={closeDelete}>
                Cancelar
              </Button>
              <Button variant="danger" disabled={isDeleting} onClick={() => void confirmDelete()}>
                {isDeleting ? 'Eliminando...' : 'Eliminar movimiento'}
              </Button>
            </div>
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
