import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Period } from '../types/domain';
import { formatPeriodLabel, getCurrentPeriod } from '../utils/format';

interface MonthNavigatorProps {
  period: Period;
  onNavigate: (delta: number) => void;
  onSelectPeriod: (period: Period) => void;
}

export function MonthNavigator({
  period,
  onNavigate,
  onSelectPeriod,
}: MonthNavigatorProps) {
  const current = getCurrentPeriod();
  const isCurrentMonth = period.year === current.year && period.month === current.month;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl border border-stone-border bg-stone-surface p-1 shadow-2xs">
      <button
        type="button"
        onClick={() => onNavigate(-1)}
        aria-label="Mes anterior"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-ink transition-colors hover:bg-stone-subtle"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      <span className="min-w-42 px-2 text-center font-display text-base font-semibold text-stone-ink">
        {formatPeriodLabel(period)}
      </span>

      <button
        type="button"
        onClick={() => onNavigate(1)}
        aria-label="Mes siguiente"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-ink transition-colors hover:bg-stone-subtle"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {!isCurrentMonth ? (
        <button
          type="button"
          onClick={() => onSelectPeriod(current)}
          className="ml-1 rounded-lg bg-pine-100 px-2.5 py-1.5 text-xs font-semibold text-pine-900 transition-colors hover:bg-pine-900 hover:text-white"
        >
          Mes actual
        </button>
      ) : null}
    </div>
  );
}
