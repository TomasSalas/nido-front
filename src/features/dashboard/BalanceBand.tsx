import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { MonthlySummary } from '../../shared/types/domain';
import { cn } from '../../shared/utils/cn';
import { formatClp } from '../../shared/utils/format';

function percentOf(part: number, whole: number): number {
  return whole > 0 ? (part / whole) * 100 : 0;
}

function Headline({ summary }: { summary: MonthlySummary }) {
  if (summary.householdIncomeClp === 0) {
    return (
      <>
        <p className="text-2xl font-bold leading-tight sm:text-3xl">
          Este mes suman {formatClp(summary.totalClp)} en gastos.
        </p>
        <p className="mt-3 text-[15px] text-stone-muted">
          Para saber cuánto queda libre,{' '}
          <Link to="/hogar" className="font-semibold text-accent-500 underline decoration-2 underline-offset-4">
            ingresa los sueldos del hogar
          </Link>
          .
        </p>
      </>
    );
  }

  const isOverspent = summary.availableClp < 0;

  return (
    <>
      <p className="text-sm text-stone-muted">{isOverspent ? 'Faltan' : 'Quedan libres'}</p>
      <p
        className={cn(
          'tabular-nums mt-1 text-[2.75rem] font-black leading-none tracking-[-0.04em] sm:text-6xl',
          isOverspent && 'text-crimson-700',
        )}
      >
        {formatClp(Math.abs(summary.availableClp))}
      </p>
      <p className="mt-3 text-sm text-stone-muted">
        de {formatClp(summary.householdIncomeClp)} que entran este mes.{' '}
        <Link to="/hogar" className="whitespace-nowrap font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500">
          Editar sueldos
        </Link>
      </p>
    </>
  );
}

function Segment({ share, className }: { share: number; className: string }) {
  if (share <= 0) return null;
  return (
    <div
      className={cn('h-full origin-left animate-grow-x', className)}
      style={{ width: `${share}%` }}
    />
  );
}

function LegendItem({ swatch, label, value }: { swatch?: string; label: ReactNode; value: number }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-sm text-stone-muted">
        {swatch ? <span className={cn('h-2.5 w-2.5 shrink-0 rounded-[2px]', swatch)} aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd className="tabular-nums mt-0.5 text-base font-bold sm:text-lg">{formatClp(value)}</dd>
    </div>
  );
}

/** How this month's income splits into paid, still to pay and free. Leaves out what savings pay. */
export function BalanceBand({ summary }: { summary: MonthlySummary }) {
  const paidClp = summary.paidClp - summary.fromSavingsPaidClp;
  const pendingClp = summary.pendingClp - (summary.fromSavingsClp - summary.fromSavingsPaidClp);
  const base = Math.max(summary.householdIncomeClp, paidClp + pendingClp, 1);
  const paidShare = Math.min(100, percentOf(paidClp, base));
  const pendingShare = Math.min(100 - paidShare, percentOf(pendingClp, base));
  const free = Math.max(0, summary.availableClp);

  return (
    <section aria-label="Balance del mes">
      <Headline summary={summary} />

      <div
        className="mt-6 flex h-4 w-full overflow-hidden rounded-[4px] bg-stone-surface ring-1 ring-stone-border ring-inset"
        role="img"
        aria-label={`Pagado ${formatClp(paidClp)}, por pagar ${formatClp(pendingClp)}, libre ${formatClp(free)}`}
      >
        <Segment share={paidShare} className="bg-moss-700" />
        <Segment share={pendingShare} className="bg-amber-500 [animation-delay:120ms]" />
      </div>

      {/* The empty part of the bar is the headline figure, so it needs no entry here. */}
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-4 sm:gap-x-12">
        <LegendItem swatch="bg-moss-700" label="Pagado" value={paidClp} />
        <LegendItem swatch="bg-amber-500" label="Por pagar" value={pendingClp} />
        {summary.fromSavingsClp > 0 ? (
          <LegendItem
            label={
              <Link to="/ahorros" className="underline decoration-stone-border decoration-2 underline-offset-4 hover:decoration-stone-ink">
                Con ahorros
              </Link>
            }
            value={summary.fromSavingsClp}
          />
        ) : null}
      </dl>
    </section>
  );
}
