import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Period } from '../types/domain';
import { formatPeriodLabel, getCurrentPeriod, isSamePeriod } from '../utils/format';

interface MonthNavigatorProps {
  period: Period;
  onNavigate: (delta: number) => void;
  onSelectPeriod: (period: Period) => void;
}

const STEP_BUTTON_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-full border border-stone-border text-stone-ink transition-colors hover:border-stone-ink hover:bg-stone-surface';

/** The month is the page title: big, with quiet steppers beside it. */
export function MonthNavigator({ period, onNavigate, onSelectPeriod }: MonthNavigatorProps) {
  const current = getCurrentPeriod();
  const isCurrentMonth = isSamePeriod(period, current);
  const [monthName, year] = formatPeriodLabel(period).split(' ');

  return (
    <div>
      <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-start sm:gap-5">
        <h1 aria-live="polite" className="min-w-0 text-3xl font-extrabold leading-none sm:text-[2.75rem]">
          {monthName} <span className="font-normal text-stone-muted">{year}</span>
        </h1>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={() => onNavigate(-1)} aria-label="Mes anterior" className={STEP_BUTTON_CLASS}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onNavigate(1)} aria-label="Mes siguiente" className={STEP_BUTTON_CLASS}>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {!isCurrentMonth ? (
        <button
          type="button"
          onClick={() => onSelectPeriod(current)}
          className="mt-2 text-sm font-semibold text-accent-500 underline decoration-accent-200 decoration-2 underline-offset-4 hover:decoration-accent-500"
        >
          Volver a {formatPeriodLabel(current).toLowerCase()}
        </button>
      ) : null}
    </div>
  );
}
