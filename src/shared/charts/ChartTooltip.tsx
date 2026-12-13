import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface TooltipRow {
  label: string;
  value: string;
  /** Tailwind bg class for the short line key; omit for plain rows. */
  keyClass?: string;
  dashed?: boolean;
}

interface ChartTooltipProps {
  title: ReactNode;
  rows: TooltipRow[];
  className?: string;
}

/** Floating readout: value leads, label follows. Text is rendered as text nodes. */
export function ChartTooltip({ title, rows, className }: ChartTooltipProps) {
  return (
    <div
      role="presentation"
      className={cn(
        'pointer-events-none absolute z-10 min-w-44 rounded-lg bg-pine-900 px-3 py-2.5 text-pine-ink shadow-raised',
        className,
      )}
    >
      <p className="text-xs font-semibold text-pine-200">{title}</p>
      <ul className="mt-1.5 space-y-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2 text-xs">
            {row.keyClass ? (
              <span
                aria-hidden="true"
                className={cn('h-0.5 w-3 shrink-0 rounded-full', row.keyClass, row.dashed && 'opacity-80')}
              />
            ) : null}
            <span className="tabular-nums font-bold text-white">{row.value}</span>
            <span className="text-pine-200">{row.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
