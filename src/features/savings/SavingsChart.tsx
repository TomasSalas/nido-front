import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ChartTooltip } from '../../shared/charts/ChartTooltip';
import type { SavingsMonth } from '../../shared/types/domain';
import { cn } from '../../shared/utils/cn';
import { formatClp, formatClpCompact, formatPeriodLabel, formatShortMonth } from '../../shared/utils/format';

const HEIGHT = 200;

/** Rounds up to 1, 2, 2.5 or 5 × 10ⁿ so gridlines land on readable amounts. */
function niceStep(value: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5].find((factor) => factor * magnitude >= value) ?? 10) * magnitude;
}

function buildScale(values: number[]) {
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const step = niceStep((top - bottom || 100_000) / 3);
  const min = Math.floor(bottom / step) * step;
  const max = Math.max(step, Math.ceil(top / step) * step);
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);
  return { ticks, toBottom: (value: number) => ((value - min) / (max - min)) * 100 };
}

/** Closing savings balance per month. Hover, or focus and use the arrow keys, to read a month. */
export function SavingsChart({ months }: { months: SavingsMonth[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const lastIndex = months.length - 1;
  const { ticks, toBottom } = buildScale(months.map((month) => month.balanceClp));
  const x = (index: number) => (index / lastIndex) * 100;
  const points = months.map((month, index) => `${x(index)},${100 - toBottom(month.balanceClp)}`).join(' ');
  const baseline = 100 - toBottom(0);
  const active = activeIndex !== null ? months[activeIndex] : undefined;
  const last = months[lastIndex];

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setActiveIndex(Math.min(lastIndex, Math.max(0, Math.round(ratio * lastIndex))));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    setActiveIndex((index) => Math.min(lastIndex, Math.max(0, (index ?? lastIndex) + step)));
  }

  const dot = (index: number, month: SavingsMonth) => (
    <span
      aria-hidden="true"
      className="absolute h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-moss-700 ring-2 ring-stone-surface"
      style={{ left: `${x(index)}%`, bottom: `${toBottom(month.balanceClp)}%` }}
    />
  );

  return (
    <figure>
      <div className="flex gap-4">
        <div className="relative w-16 shrink-0 text-xs text-stone-muted" style={{ height: HEIGHT }} aria-hidden="true">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="tabular-nums absolute right-0 translate-y-1/2 whitespace-nowrap"
              style={{ bottom: `${toBottom(tick)}%` }}
            >
              {tick < 0 ? `-${formatClpCompact(-tick)}` : formatClpCompact(tick)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1 pr-3">
          <div
            role="img"
            tabIndex={0}
            aria-label={`Saldo de ahorros por mes${last ? `. ${formatPeriodLabel(last)}: ${formatClp(last.balanceClp)}` : ''}. El detalle está en la tabla.`}
            onPointerMove={handlePointer}
            onPointerDown={handlePointer}
            onPointerLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex((index) => index ?? lastIndex)}
            onBlur={() => setActiveIndex(null)}
            onKeyDown={handleKeyDown}
            className="relative touch-pan-y rounded-sm"
            style={{ height: HEIGHT }}
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                className={cn('absolute inset-x-0 border-t', tick === 0 ? 'border-stone-muted' : 'border-stone-subtle')}
                style={{ bottom: `${toBottom(tick)}%` }}
              />
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <polygon points={`0,${baseline} ${points} 100,${baseline}`} className="fill-moss-700/10" />
              <polyline
                points={points}
                fill="none"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="stroke-moss-700"
              />
            </svg>

            {active && activeIndex !== null ? (
              <>
                <div className="absolute inset-y-0 border-l border-stone-muted/60" style={{ left: `${x(activeIndex)}%` }} />
                {dot(activeIndex, active)}
                <div
                  className="absolute top-0"
                  style={activeIndex > lastIndex / 2 ? { right: `${100 - x(activeIndex)}%` } : { left: `${x(activeIndex)}%` }}
                >
                  <ChartTooltip
                    title={formatPeriodLabel(active)}
                    className={activeIndex > lastIndex / 2 ? 'right-3' : 'left-3'}
                    rows={[
                      { label: 'saldo', value: formatClp(active.balanceClp), keyClass: 'bg-moss-500' },
                      { label: 'entró', value: formatClp(active.inClp) },
                      { label: 'salió', value: formatClp(active.outClp) },
                    ]}
                  />
                </div>
              </>
            ) : last ? (
              dot(lastIndex, last)
            ) : null}
          </div>

          <div className="relative mt-2 h-4 text-xs text-stone-muted" aria-hidden="true">
            {months.map((month, index) => (
              <span
                key={`${month.year}-${month.month}`}
                className={cn(
                  'absolute -translate-x-1/2 whitespace-nowrap',
                  index === lastIndex && 'font-bold text-stone-ink',
                  // Every other label on narrow screens, always keeping the last month.
                  months.length > 6 && (lastIndex - index) % 2 === 1 && 'max-sm:hidden',
                )}
                style={{ left: `${x(index)}%` }}
              >
                {formatShortMonth(month)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
