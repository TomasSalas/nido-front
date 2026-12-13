import { cn } from '../utils/cn';

interface SkeletonRowsProps {
  count?: number;
  className?: string;
  rowClassName?: string;
}

export function SkeletonRows({ count = 3, className, rowClassName = 'h-12' }: SkeletonRowsProps) {
  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-label="Cargando">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={cn('animate-pulse rounded-lg bg-stone-subtle', rowClassName)} />
      ))}
    </div>
  );
}
