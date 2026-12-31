import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { YouBadge } from '../../shared/ui/Badge';
import { Button } from '../../shared/ui/Button';
import { PageHeader } from '../../shared/ui/PageHeader';
import { useAuthStore } from '../auth/auth.store';
import { HouseholdIncomesForm } from './HouseholdIncomesForm';

export function HouseholdPage() {
  const household = useAuthStore((s) => s.household);
  const members = useAuthStore((s) => s.members);
  const user = useAuthStore((s) => s.user);
  const updateHouseholdIncomes = useAuthStore((s) => s.updateHouseholdIncomes);
  const [copied, setCopied] = useState(false);

  async function copyInviteCode() {
    if (!household?.inviteCode) return;
    await navigator.clipboard.writeText(household.inviteCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Mi Nido" />

      <section className="nido-card p-6">
        <h2 className="text-lg font-semibold text-stone-ink">Sueldos mensuales</h2>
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
        <section className="nido-card p-6">
          <h2 className="text-lg font-semibold text-stone-ink">
            {household?.name ?? 'Hogar compartido'}
          </h2>
          <p className="mt-1.5 text-sm text-stone-muted">
            Tu pareja usa este código al crear su cuenta.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-pine-900/20 bg-pine-50 px-4 py-3.5">
            <span aria-live="polite" className="text-3xl font-black tracking-[0.18em] text-stone-ink">
              {household?.inviteCode ?? '------'}
            </span>
            <Button size="sm" onClick={() => void copyInviteCode()} className="min-h-10 px-3.5">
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
            </Button>
          </div>
        </section>

        {/* Members List */}
        <section className="nido-card p-6">
          <h2 className="text-lg font-semibold text-stone-ink">Integrantes</h2>

          <ul className="mt-4 divide-y divide-stone-subtle">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-ink">
                    {member.name}
                    {member.id === user?.id ? <YouBadge /> : null}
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
