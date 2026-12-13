import type { ReactNode } from 'react';
import type { ExpenseCategory } from '../types/domain';
import { cn } from '../utils/cn';
import { CATEGORY_META } from '../utils/format';

type BadgeTone = 'neutral' | 'brand' | 'accent' | 'success' | 'warning';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-stone-subtle text-stone-muted',
  brand: 'bg-pine-100 text-pine-900',
  accent: 'bg-accent-100 text-accent-600',
  success: 'bg-moss-100 text-moss-700',
  warning: 'bg-amber-100 text-amber-700',
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'tabular-nums inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: ExpenseCategory }) {
  const meta = CATEGORY_META[category];
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-stone-ink">
      <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: meta.dotColor }} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function YouBadge() {
  return (
    <Badge tone="brand" className="ml-2 align-middle">
      Tú
    </Badge>
  );
}
