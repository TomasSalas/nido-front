import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '../utils/cn';

type AlertTone = 'error' | 'success';

const TONE_CLASSES: Record<AlertTone, string> = {
  error: 'border-crimson-700/20 bg-crimson-100 text-crimson-700',
  success: 'border-moss-700/20 bg-moss-100 text-moss-700',
};

interface AlertProps {
  tone: AlertTone;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({ tone, children, onDismiss, className }: AlertProps) {
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="-my-1 -mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
