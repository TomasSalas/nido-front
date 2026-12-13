import { useEffect, useMemo, useState } from 'react';
import type { User } from '../../shared/types/domain';
import { Alert } from '../../shared/ui/Alert';
import { YouBadge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { MoneyInput } from '../../shared/ui/MoneyInput';
import { getErrorMessage } from '../../shared/utils/errors';
import { formatClp, formatClpInput, parseClpInput } from '../../shared/utils/format';

type IncomeUpdate = { userId: string; monthlyIncomeClp: number };

function toInputValues(members: User[]): Record<string, string> {
  return Object.fromEntries(
    members.map((member) => [
      member.id,
      member.monthlyIncomeClp > 0 ? formatClpInput(member.monthlyIncomeClp) : '',
    ]),
  );
}

interface HouseholdIncomesFormProps {
  members: User[];
  currentUserId?: string;
  submitLabel: string;
  onSave: (incomes: IncomeUpdate[]) => Promise<void>;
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
    setValues(toInputValues(members));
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
      setError(getErrorMessage(err, 'No pudimos guardar los sueldos.'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error ? <Alert tone="error">{error}</Alert> : null}
      {savedNotice ? (
        <Alert tone="success" onDismiss={() => setSavedNotice(false)}>
          Sueldos mensuales guardados correctamente.
        </Alert>
      ) : null}

      <div className="space-y-4">
        {members.map((member, index) => {
          const formatted = values[member.id] ?? '';
          const inputId = `income-${member.id}`;

          return (
            <div
              key={member.id}
              className="rounded-lg border border-stone-border bg-stone-ground/60 p-4 transition-colors focus-within:border-pine-300 focus-within:bg-stone-surface"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor={inputId} className="text-sm font-semibold text-stone-ink">
                  {member.name}
                  {member.id === currentUserId ? <YouBadge /> : null}
                </label>
                <span className="text-xs text-stone-muted">{member.email}</span>
              </div>

              <div className="mt-2.5">
                <MoneyInput
                  id={inputId}
                  autoFocus={index === 0}
                  enterKeyHint={index === members.length - 1 ? 'done' : 'next'}
                  value={formatted}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, [member.id]: formatClpInput(e.target.value) }));
                    setSavedNotice(false);
                  }}
                  placeholder="1.500.000"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 border-t border-stone-border pt-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-stone-muted">Entran al hogar cada mes</p>
          <p className="tabular-nums text-4xl font-black tracking-[-0.04em]">{formatClp(totalIncomeClp)}</p>
        </div>

        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? 'Guardando...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
