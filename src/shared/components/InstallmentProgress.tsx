import { cn } from '../utils/cn';
import { formatEstimatedEndMonth } from '../utils/format';

interface InstallmentProgressProps {
  current: number;
  total: number;
  year: number;
  month: number;
  compact?: boolean;
}

/** Every installment debt uses the same fixed number of ticks, whatever its total. */
const TICKS = 20;

/**
 * Installment tally: a fixed row of ticks filled in proportion to the cuotas
 * already reached. The exact ratio is always shown in text beside it.
 */
export function InstallmentProgress({
  current,
  total,
  year,
  month,
  compact = false,
}: InstallmentProgressProps) {
  const isFinal = current >= total;
  const endLabel = formatEstimatedEndMonth(year, month, current, total);
  const filled = Math.max(1, Math.min(TICKS, Math.round((current / total) * TICKS)));

  return (
    <div className={compact ? 'w-52' : 'w-full'}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="tabular-nums whitespace-nowrap text-xs font-bold text-stone-ink">
          {current}
          <span className="font-medium text-stone-muted"> de {total}</span>
        </span>
        <EndLabel label={endLabel} isFinal={isFinal} />
      </div>

      <div
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Cuota ${current} de ${total}, ${endLabel.toLowerCase()}`}
        className={cn('mt-1.5 grid', compact ? 'h-1.5 gap-[2px]' : 'h-2 gap-[3px]')}
        style={{ gridTemplateColumns: `repeat(${TICKS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: TICKS }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn('rounded-[2px]', index < filled ? 'bg-moss-700' : 'bg-stone-border/70')}
          />
        ))}
      </div>
    </div>
  );
}

function EndLabel({ label, isFinal }: { label: string; isFinal: boolean }) {
  return (
    <span className={cn('whitespace-nowrap text-[11px] font-medium', isFinal ? 'text-moss-700' : 'text-stone-muted')}>
      {label}
    </span>
  );
}
