import { useState, type ReactNode } from 'react';
import { cn } from '../utils/cn';
import { ChartTooltip, type TooltipRow } from './ChartTooltip';

export interface RankedBarItem {
  key: string;
  label: string;
  /** Secondary text under the label (e.g. "termina oct 2029"). */
  detail?: ReactNode;
  value: number;
  /** The single number printed at the bar end. */
  valueLabel: string;
  tooltipRows: TooltipRow[];
}

interface RankedBarsProps {
  items: RankedBarItem[];
  /** Tailwind bg class: one hue for every bar (magnitude, not identity). */
  barClass: string;
  ariaLabel: string;
}

/**
 * Ranked horizontal bars, largest first, one hue. Label above, bar from a shared
 * baseline with a 4px rounded data-end, one value at the tip. Hover or focus a row
 * for the tooltip; every value is also printed, so the tooltip never gates data.
 */
export function RankedBars({ items, barClass, ariaLabel }: RankedBarsProps) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul aria-label={ariaLabel} className="space-y-3.5">
      {items.map((item) => {
        const isActive = active === item.key;
        const isDimmed = active !== null && !isActive;
        return (
          <li
            key={item.key}
            tabIndex={0}
            onPointerEnter={() => setActive(item.key)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(item.key)}
            onBlur={() => setActive(null)}
            aria-label={`${item.label}: ${item.valueLabel}`}
            className="relative -mx-2 rounded-lg px-2 py-1 outline-offset-0"
          >
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate font-semibold">{item.label}</span>
              {item.detail ? <span className="shrink-0 text-xs text-stone-muted">{item.detail}</span> : null}
            </div>
            <div className="mt-1.5 flex items-center gap-2.5">
              <div className="h-3 flex-1">
                <div
                  className={cn(
                    'h-full rounded-r-[4px] transition-opacity duration-150',
                    barClass,
                    isDimmed && 'opacity-35',
                  )}
                  style={{ width: `${Math.max(1, (item.value / max) * 100)}%` }}
                />
              </div>
              <span className="tabular-nums w-24 shrink-0 text-right text-sm font-bold">{item.valueLabel}</span>
            </div>
            {isActive ? (
              <ChartTooltip title={item.label} rows={item.tooltipRows} className="bottom-full left-2 mb-1" />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
