import type { ReactNode } from 'react';

interface PageHeaderProps {
  /** Plain title. Omit when `children` already renders the page h1 (e.g. the month). */
  title?: string;
  description?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, description, children, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {title ? <h1 className="text-3xl font-extrabold leading-none sm:text-[2.75rem]">{title}</h1> : null}
        {children}
        {description ? <p className="mt-3 max-w-prose text-base text-stone-muted">{description}</p> : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2.5 max-sm:mt-4 max-sm:[&>*]:flex-1">{actions}</div>
      ) : null}
    </header>
  );
}
