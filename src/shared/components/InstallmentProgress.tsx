import { formatEstimatedEndMonth } from '../utils/format';

interface InstallmentProgressProps {
  current: number;
  total: number;
  year: number;
  month: number;
  compact?: boolean;
}

export function InstallmentProgress({
  current,
  total,
  year,
  month,
  compact = false,
}: InstallmentProgressProps) {
  const percent = Math.min(100, Math.max(0, Math.round((current / total) * 100)));
  const isFinal = current >= total;
  const endLabel = formatEstimatedEndMonth(year, month, current, total);

  return (
    <div className={compact ? 'min-w-29' : 'min-w-36'}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="tabular-nums text-xs font-semibold text-stone-ink">
          Cuota {current}/{total}
        </span>
        <span
          className={`text-[11px] font-medium ${
            isFinal ? 'text-moss-700' : 'text-stone-muted'
          }`}
        >
          {endLabel}
        </span>
      </div>
      <div
        className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-subtle"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Cuota ${current} de ${total}`}
      >
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{
            width: `${percent}%`,
            backgroundColor: isFinal
              ? 'var(--color-moss-700)'
              : 'var(--color-terracotta-500)',
          }}
        />
      </div>
    </div>
  );
}
