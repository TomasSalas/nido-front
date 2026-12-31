import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

/** Placeholder shape. Size it like the text or control it stands for. */
export function Bone({ className, round = false }: { className?: string; round?: boolean }) {
  return <span className={cn('block bg-stone-ink/8', round ? 'rounded-full' : 'rounded-md', className)} aria-hidden="true" />;
}

/** Wraps bones: announces loading, and fades in late so quick loads show no flicker. */
export function Skeleton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-label="Cargando" className={cn('nido-skeleton', className)}>
      {children}
    </div>
  );
}

interface SkeletonRowsProps {
  count?: number;
  className?: string;
  rowClassName?: string;
}

export function SkeletonRows({ count = 3, className, rowClassName = 'h-12' }: SkeletonRowsProps) {
  return (
    <Skeleton className={cn('space-y-3', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Bone key={index} className={rowClassName} />
      ))}
    </Skeleton>
  );
}
