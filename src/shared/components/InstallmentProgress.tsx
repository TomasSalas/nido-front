import { cn } from '../utils/cn';
import { formatEstimatedEndMonth } from '../utils/format';

interface InstallmentProgressProps {
  current: number;
  total: number;
  year: number;
  month: number;
  compact?: boolean;
}

/** Installment bar: its fill is exactly current / total, the ratio shown in text above it. */
export function InstallmentProgress({
  current,
  total,
  year,
  month,
  compact = false,
}: InstallmentProgressProps) {
  const isFinal = current >= total;
  const endLabel = formatEstimatedEndMonth(year, month, current, total);
  const percent = Math.min(100, (current / total) * 100);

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
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`Cuota ${current} de ${total}, ${endLabel.toLowerCase()}`}
        className={cn('mt-1.5 overflow-hidden rounded-full bg-stone-border/70', compact ? 'h-1.5' : 'h-2')}
      >
        <div className="h-full bg-moss-700" style={{ width: `${percent}%` }} />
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
