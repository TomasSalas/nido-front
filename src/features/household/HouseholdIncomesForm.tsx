import { useEffect, useMemo, useState } from 'react';
import { Wallet } from 'lucide-react';
import type { User } from '../../shared/types/domain';
import { formatClp, formatClpInput, parseClpInput } from '../../shared/utils/format';

interface HouseholdIncomesFormProps {
  members: User[];
  currentUserId?: string;
  submitLabel: string;
  onSave: (incomes: Array<{ userId: string; monthlyIncomeClp: number }>) => Promise<void>;
  onSaved?: () => void;
}

export function HouseholdIncomesForm({
  members,
  currentUserId,
  submitLabel,
  onSave,
  onSaved,
}: HouseholdIncomesFormProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const member of members) {
      initial[member.id] = member.monthlyIncomeClp > 0 ? formatClpInput(member.monthlyIncomeClp) : '';
    }
    setValues(initial);
  }, [members]);

  const totalIncomeClp = useMemo(() => {
    return members.reduce((sum, member) => sum + parseClpInput(values[member.id] ?? ''), 0);
  }, [members, values]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);
    setIsSaving(true);

    try {
      const payload = members.map((member) => ({
        userId: member.id,
        monthlyIncomeClp: parseClpInput(values[member.id] ?? ''),
      }));
      await onSave(payload);
      setSavedNotice(true);
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos guardar los sueldos.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-crimson-700/25 bg-crimson-100 px-4 py-3 text-sm font-medium text-crimson-700"
        >
          {error}
        </div>
      ) : null}

      {savedNotice ? (
        <div
          role="status"
          className="rounded-xl border border-moss-700/25 bg-moss-100 px-4 py-3 text-sm font-medium text-moss-700"
        >
          Sueldos mensuales guardados correctamente.
        </div>
      ) : null}

      <div className="space-y-4">
        {members.map((member, index) => {
          const formatted = values[member.id] ?? '';
          const inputId = `income-${member.id}`;

          return (
            <div
              key={member.id}
              className="rounded-xl border border-stone-border bg-stone-ground/60 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor={inputId} className="text-sm font-semibold text-stone-ink">
                  {member.name}
                  {member.id === currentUserId ? (
                    <span className="ml-2 rounded-md bg-pine-100 px-2 py-0.5 text-[11px] font-semibold text-pine-900">
                      Tú
                    </span>
                  ) : null}
                </label>
                <span className="text-xs text-stone-muted">{member.email}</span>
              </div>

              <div className="relative mt-2.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-muted"
                >
                  $
                </span>
                <input
                  id={inputId}
                  type="text"
                  inputMode="numeric"
                  autoFocus={index === 0}
                  enterKeyHint={index === members.length - 1 ? 'done' : 'next'}
                  value={formatted}
                  onChange={(e) => {
                    setValues((prev) => ({
                      ...prev,
                      [member.id]: formatClpInput(e.target.value),
                    }));
                    setSavedNotice(false);
                  }}
                  placeholder="1.500.000"
                  className="tabular-nums min-h-12 w-full rounded-xl border border-stone-border bg-stone-surface pl-8 pr-14 font-semibold text-stone-ink"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-muted"
                >
                  CLP
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-pine-900/20 bg-pine-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pine-900 text-white">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold text-stone-muted">Ingreso mensual total del hogar</p>
            <p className="tabular-nums font-display text-2xl font-bold text-pine-900">
              {formatClp(totalIncomeClp)}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="min-h-12 rounded-xl bg-pine-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
        >
          {isSaving ? 'Guardando...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
