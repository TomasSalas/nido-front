import { Bone, Skeleton } from './Skeleton';

/** Uneven widths, so the bones read as text. */
const NAME_WIDTHS = ['w-24', 'w-36', 'w-28', 'w-40', 'w-20', 'w-32', 'w-28', 'w-36'];

/** Same rows as ExpenseTable: check circle, name, category and amount. */
export function LedgerSkeleton() {
  return (
    <Skeleton className="divide-y divide-stone-subtle">
      {NAME_WIDTHS.map((width, index) => (
        <div key={index} className="flex items-start gap-3 px-4 py-3.5 md:items-center md:px-5 md:py-3">
          <Bone round className="h-6 w-6 shrink-0" />
          <div className="flex-1 md:flex md:items-center">
            <div className="flex h-6 items-center md:w-2/5">
              <Bone className={`h-3.5 ${width}`} />
            </div>
            <Bone className="mt-1.5 h-3 w-24 md:mt-0" />
          </div>
          <Bone className="mt-1 h-3.5 w-20 md:mr-9 md:mt-0" />
        </div>
      ))}
    </Skeleton>
  );
}

function CardSkeleton({ rows }: { rows: number }) {
  return (
    <div className="nido-card p-5 sm:p-6">
      <Bone className="h-5 w-40" />
      <div className="mt-6 space-y-5">
        {NAME_WIDTHS.slice(0, rows).map((width, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <Bone className={`h-3.5 ${width}`} />
            <Bone className="h-3.5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Same blocks as the summary: free money, its bar and legend, then two columns of cards. */
export function SummarySkeleton() {
  return (
    <Skeleton className="space-y-8">
      <div>
        <Bone className="h-4 w-24" />
        <Bone className="mt-2 h-11 w-56 sm:h-[3.75rem] sm:w-80" />
        <Bone className="mt-3 h-4 w-64" />
        <Bone className="mt-7 h-4 w-full" />
        <div className="mt-4 flex gap-8 sm:gap-12">
          {[0, 1].map((index) => (
            <div key={index}>
              <Bone className="h-4 w-16" />
              <Bone className="mt-2 h-5.5 w-24 sm:h-6.5" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 md:items-start md:gap-6">
        <CardSkeleton rows={5} />
        <CardSkeleton rows={6} />
      </div>
    </Skeleton>
  );
}

/** Same blocks as savings: balance, then the monthly card and the entries card. */
export function SavingsSkeleton() {
  return (
    <Skeleton className="space-y-8">
      <div>
        <Bone className="h-4 w-28" />
        <Bone className="mt-2 h-11 w-56 sm:h-[3.75rem] sm:w-80" />
        <Bone className="mt-3 h-4 w-44" />
      </div>
      <CardSkeleton rows={3} />
      <CardSkeleton rows={4} />
    </Skeleton>
  );
}

/** While the session is restored: the page title plus the skeleton of the page being opened. */
export function BootSkeleton({ pathname }: { pathname: string }) {
  return (
    <div className={pathname === '/' || pathname === '/ahorros' ? 'space-y-8' : 'space-y-6'}>
      <Skeleton>
        <Bone className="h-11 w-44 sm:h-10 sm:w-64 lg:h-11" />
        {pathname === '/gastos' ? (
          <div className="mt-3 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:justify-between">
            <Bone className="h-11 sm:h-10 sm:w-72" />
            <Bone className="h-12 sm:h-10 sm:w-96" />
          </div>
        ) : null}
        {pathname === '/ahorros' ? <Bone className="mt-6.5 h-11 sm:mt-7 sm:h-10 sm:w-52 lg:hidden" /> : null}
      </Skeleton>
      {pathname === '/gastos' ? (
        <div className="nido-card overflow-hidden">
          <LedgerSkeleton />
        </div>
      ) : pathname === '/ahorros' ? (
        <SavingsSkeleton />
      ) : pathname === '/hogar' ? (
        <Skeleton>
          <CardSkeleton rows={3} />
        </Skeleton>
      ) : (
        <SummarySkeleton />
      )}
    </div>
  );
}
