import { cn } from '../utils/cn';

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  /** `null` keeps the space of a count that is still loading. */
  options: { value: T; label: string; count?: number | null }[];
  onChange: (value: T) => void;
  className?: string;
}

/** iOS-style segmented control: equal segments and a white thumb that slides to the selected one. */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));

  return (
    <div role="group" aria-label={label} className={cn('rounded-xl bg-stone-ink/8 p-0.5', className)}>
      <div className="relative grid" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-[0.625rem] bg-stone-surface shadow-[0_1px_4px_rgb(22_33_27/0.16)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          style={{ width: `${100 / options.length}%`, transform: `translateX(${selectedIndex * 100}%)` }}
        />
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(option.value)}
              className={cn(
                'relative flex min-h-11 flex-col items-center justify-center rounded-[0.625rem] px-1 text-xs font-semibold transition-colors sm:min-h-9 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-[13px]',
                isSelected ? 'text-stone-ink' : 'text-stone-muted hover:text-stone-ink',
              )}
            >
              {option.label}
              {option.count !== undefined ? (
                <span className="tabular-nums font-normal text-stone-muted">{option.count ?? '\u00a0'}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
