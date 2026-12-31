import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Period } from '../types/domain';
import { formatPeriodLabel, getCurrentPeriod, isSamePeriod } from '../utils/format';

interface MonthNavigatorProps {
  period: Period;
  onNavigate: (delta: number) => void;
  onSelectPeriod: (period: Period) => void;
}

const STEP_BUTTON_CLASS =
  'flex h-11 min-w-10 items-center justify-center text-stone-ink transition-colors hover:bg-stone-subtle disabled:text-stone-muted/60 disabled:hover:bg-transparent sm:h-10';

/** The month is the page title: big, with the stepper beside it. "Hoy" stays in place, disabled, on the current month. */
export function MonthNavigator({ period, onNavigate, onSelectPeriod }: MonthNavigatorProps) {
  const current = getCurrentPeriod();
  const isCurrentMonth = isSamePeriod(period, current);
  const [monthName, year] = formatPeriodLabel(period).split(' ');

  return (
    <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-4 lg:gap-5">
      <h1
        aria-live="polite"
        className="min-w-0 whitespace-nowrap text-[1.625rem] font-extrabold leading-none max-[389px]:text-[1.375rem] sm:text-[2rem] lg:text-[2.75rem]"
      >
        {monthName} <span className="font-normal text-stone-muted">{year}</span>
      </h1>
      <div
        role="group"
        aria-label="Cambiar de mes"
        className="flex shrink-0 divide-x divide-stone-border overflow-hidden rounded-md border border-stone-border bg-stone-surface"
      >
        <button type="button" onClick={() => onNavigate(-1)} aria-label="Mes anterior" className={STEP_BUTTON_CLASS}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={isCurrentMonth}
          onClick={() => onSelectPeriod(current)}
          aria-label={`Hoy, ${formatPeriodLabel(current).toLowerCase()}`}
          className={`${STEP_BUTTON_CLASS} px-3 text-[13px] font-semibold`}
        >
          Hoy
        </button>
        <button type="button" onClick={() => onNavigate(1)} aria-label="Mes siguiente" className={STEP_BUTTON_CLASS}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
