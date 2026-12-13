import { useState, type ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
  /** Printed in the legend row and announced to screen readers. */
  valueLabel: string;
  detail: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  center: ReactNode;
  ariaLabel: string;
}

const SIZE = 200;
const STROKE = 30;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** 2px surface gap between segments, measured along the ring. */
const GAP = 2;

/**
 * Donut with a legend that carries every name and value, so color is never the
 * only cue. Hovering or focusing a legend row or a segment highlights both.
 */
export function DonutChart({ slices, center, ariaLabel }: DonutChartProps) {
  const [active, setActive] = useState<string | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const activeSlice = slices.find((slice) => slice.key === active) ?? null;

  let offset = 0;
  const arcs = slices.map((slice) => {
    const length = total > 0 ? (slice.value / total) * CIRCUMFERENCE : 0;
    const arc = { ...slice, length: Math.max(0, length - GAP), offset };
    offset += length;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full -rotate-90" role="img" aria-label={ariaLabel}>
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="var(--color-stone-subtle)"
            strokeWidth={STROKE}
          />
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth={active === arc.key ? STROKE + 6 : STROKE}
              strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
              strokeDashoffset={-arc.offset}
              className={cn(
                'cursor-pointer transition-[stroke-width,opacity] duration-150',
                active && active !== arc.key && 'opacity-30',
              )}
              onPointerEnter={() => setActive(arc.key)}
              onPointerLeave={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          {activeSlice ? (
            <>
              <span className="tabular-nums text-2xl font-extrabold tracking-[-0.03em]">{activeSlice.detail}</span>
              <span className="mt-0.5 line-clamp-2 text-xs text-stone-muted">{activeSlice.label}</span>
            </>
          ) : (
            center
          )}
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 divide-y divide-stone-subtle" aria-label="Detalle por categoría">
        {slices.map((slice) => (
          <li
            key={slice.key}
            tabIndex={0}
            onPointerEnter={() => setActive(slice.key)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(slice.key)}
            onBlur={() => setActive(null)}
            className={cn(
              '-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 text-sm transition-opacity',
              active && active !== slice.key && 'opacity-45',
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-3 w-3 shrink-0 rounded-[3px]"
                style={{ backgroundColor: slice.color }}
                aria-hidden="true"
              />
              <span className="truncate font-semibold">{slice.label}</span>
              <span className="tabular-nums shrink-0 text-xs text-stone-muted">{slice.detail}</span>
            </span>
            <span className="tabular-nums shrink-0 font-bold">{slice.valueLabel}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
