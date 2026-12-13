import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, actions }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 sm:px-10">
      <Icon className="h-7 w-7 text-stone-muted" strokeWidth={1.5} aria-hidden="true" />
      <h2 className="mt-4 text-2xl font-bold text-stone-ink">{title}</h2>
      {description ? <p className="mt-2 max-w-md text-[15px] text-stone-muted">{description}</p> : null}
      {actions ? <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
