import { useState } from 'react';
import { Check, Copy, Users } from 'lucide-react';
import { useAuthStore } from '../auth/auth.store';
import { HouseholdIncomesForm } from './HouseholdIncomesForm';

export function HouseholdPage() {
  const { household, members, user, updateHouseholdIncomes } = useAuthStore();
  const [copied, setCopied] = useState(false);

  async function copyInviteCode() {
    if (!household?.inviteCode) return;
    await navigator.clipboard.writeText(household.inviteCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-stone-ink">Mi Nido</h1>
        <p className="mt-1 text-sm text-stone-muted">
          Configura los sueldos mensuales del hogar e invita a tu pareja a gestionar las mismas
          cuentas.
        </p>
      </header>

      {/* Household Salaries Configuration */}
      <section className="rounded-2xl border border-stone-border bg-stone-surface p-6">
        <h2 className="text-lg font-semibold text-stone-ink">Sueldos mensuales del hogar</h2>
        <p className="mt-1 text-sm text-stone-muted">
          Esta suma se usa en el Resumen mensual para calcular tu saldo disponible después de gastos
          y cuotas.
        </p>
        <div className="mt-5">
          <HouseholdIncomesForm
            members={members}
            currentUserId={user?.id}
            submitLabel="Actualizar sueldos"
            onSave={updateHouseholdIncomes}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Invite Code Panel */}
        <section className="rounded-2xl border border-stone-border bg-stone-surface p-6">
          <h2 className="text-lg font-semibold text-stone-ink">
            {household?.name ?? 'Hogar compartido'}
          </h2>
          <p className="mt-1.5 text-sm text-stone-muted">
            Comparte este código con tu pareja para que se una al mismo Nido al crear su cuenta.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-pine-900/20 bg-pine-50 px-4 py-3.5">
            <span className="font-mono text-2xl font-bold tracking-[0.22em] text-pine-900">
              {household?.inviteCode ?? '------'}
            </span>
            <button
              type="button"
              onClick={() => void copyInviteCode()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-pine-900 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-pine-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar código
                </>
              )}
            </button>
          </div>
        </section>

        {/* Members List */}
        <section className="rounded-2xl border border-stone-border bg-stone-surface p-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-pine-900" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-stone-ink">
              Integrantes ({members.length})
            </h2>
          </div>

          <ul className="mt-4 divide-y divide-stone-subtle">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-ink">
                    {member.name}
                    {member.id === user?.id ? (
                      <span className="ml-2 rounded-md bg-pine-100 px-2 py-0.5 text-[11px] font-semibold text-pine-900">
                        Tú
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-stone-muted">{member.email}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
