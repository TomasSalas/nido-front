import { Link } from 'react-router-dom';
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
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-stone-muted">
        de {formatClp(summary.householdIncomeClp)} que entran este mes.{' '}
        {isOverspent
          ? 'Los gastos superan los ingresos del hogar.'
          : `Ya está comprometido el ${Math.round(percentOf(summary.totalClp - summary.fromSavingsClp, summary.householdIncomeClp))}%.`}{' '}
        <Link to="/hogar" className="whitespace-nowrap font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500">
          Editar sueldos
        </Link>
      </p>
      {summary.fromSavingsClp > 0 ? (
        <p className="mt-1 text-sm text-stone-muted">
          Aparte, {formatClp(summary.fromSavingsClp)} se pagan con los{' '}
          <Link to="/ahorros" className="font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500">
            ahorros
          </Link>
          .
        </p>
      ) : null}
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

function LegendItem({
  swatch,
  label,
  value,
  strong = false,
}: {
  swatch: string;
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-8 lg:border-b lg:border-stone-border lg:py-2 lg:last:border-b-0">
      <dt className="flex items-center gap-2 text-sm text-stone-muted">
        <span className={cn('h-3 w-3 shrink-0 rounded-[3px]', swatch)} aria-hidden="true" />
        {label}
      </dt>
      <dd className={cn('tabular-nums text-lg', strong ? 'font-extrabold' : 'font-bold')}>
        {formatClp(value)}
      </dd>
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
    // Mobile: headline, bar, legend. Desktop: headline beside legend, bar spanning below.
    <section aria-label="Balance del mes" className="grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_18rem] lg:items-end">
      <div className="lg:col-start-1 lg:row-start-1">
        <Headline summary={summary} />
      </div>
        <dl className="grid grid-cols-3 gap-4 lg:col-start-2 lg:row-start-1 lg:grid-cols-1 lg:gap-0 max-lg:row-start-3">
          <LegendItem swatch="bg-moss-700" label="Pagado" value={paidClp} />
          <LegendItem swatch="bg-amber-500" label="Por pagar" value={pendingClp} strong />
          <LegendItem swatch="bg-stone-surface ring-1 ring-stone-border ring-inset" label="Libre" value={free} />
        </dl>

      <div
        className="flex h-3 w-full overflow-hidden lg:col-span-2 lg:mt-2 max-lg:row-start-2 rounded-[4px] bg-stone-surface ring-1 ring-stone-border ring-inset"
        role="img"
        aria-label={`Pagado ${formatClp(paidClp)}, por pagar ${formatClp(pendingClp)}, libre ${formatClp(free)}`}
      >
        <Segment share={paidShare} className="bg-moss-700" />
        <Segment share={pendingShare} className="bg-amber-500 [animation-delay:120ms]" />
      </div>
    </section>
  );
}
