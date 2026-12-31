import { cn } from '../utils/cn';

interface WordmarkProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
  xl: 'text-6xl',
} as const;

/** "nido" wordmark: the dot of the i is an egg in ciruela. */
export function Wordmark({ size = 'md', className }: WordmarkProps) {
  return (
    <span
      className={cn('inline-flex items-baseline font-brand font-black leading-none tracking-[-0.06em]', SIZE_CLASSES[size], className)}
      aria-label="Nido"
      role="img"
    >
      <span aria-hidden="true">n</span>
      <span aria-hidden="true" className="relative">
        ı
        <span className="absolute left-1/2 top-[-0.02em] h-[0.2em] w-[0.16em] -translate-x-1/2 rounded-[50%] bg-accent-500" />
      </span>
      <span aria-hidden="true">do</span>
    </span>
  );
}
