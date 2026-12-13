import { InstallmentProgress } from '../../shared/components/InstallmentProgress';
import { Wordmark } from '../../shared/ui/BrandMark';
import { formatClp } from '../../shared/utils/format';

const SAMPLE_ROWS = [
  { name: 'Dividendo', amount: 612_000, current: 87, total: 240 },
  { name: 'Crédito de consumo', amount: 185_000, current: 3, total: 48 },
  { name: 'Notebook en cuotas', amount: 74_990, current: 11, total: 12 },
];

/** Left-hand panel on wide screens: a sample of what the ledger keeps track of. */
export function AuthBrandPanel() {
  return (
    <section className="hidden flex-col justify-between border-r border-stone-border px-14 py-12 lg:flex">
      <Wordmark size="lg" />

      <div className="max-w-lg">
        <h1 className="text-5xl font-extrabold leading-[1.02] tracking-[-0.035em] xl:text-6xl">
          Las cuentas del mes, claras para los dos.
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-stone-muted">
          Anoten lo que pagan cada mes y sigan sus créditos cuota a cuota. Al empezar un mes nuevo,
          copian el anterior y cada cuota avanza sola.
        </p>

        <ul className="mt-10 divide-y divide-stone-subtle rounded-[0.875rem] border border-stone-border bg-stone-surface px-5 shadow-raised">
          {SAMPLE_ROWS.map((row) => (
            <li key={row.name} className="grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-2 py-4">
              <span className="text-[15px] font-semibold">{row.name}</span>
              <span className="tabular-nums text-[15px] font-bold">{formatClp(row.amount)}</span>
              <div className="col-span-2">
                <InstallmentProgress current={row.current} total={row.total} year={2026} month={12} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-stone-muted">Un solo registro para todo el hogar.</p>
    </section>
  );
}
