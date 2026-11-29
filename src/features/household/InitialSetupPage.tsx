import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuthStore } from '../auth/auth.store';
import { HouseholdIncomesForm } from './HouseholdIncomesForm';

export function InitialSetupPage() {
  const { household, members, user, updateHouseholdIncomes } = useAuthStore();
  const navigate = useNavigate();

  async function handleSkip() {
    await updateHouseholdIncomes(
      members.map((m) => ({ userId: m.id, monthlyIncomeClp: m.monthlyIncomeClp })),
    );
    navigate('/', { replace: true });
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-stone-ground px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine-900 text-white shadow-sm">
            <Home className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block font-display text-xl font-bold text-stone-ink">Nido</span>
            <span className="block text-xs font-medium text-stone-muted">
              {household?.name ?? 'Configuración inicial'}
            </span>
          </div>
        </div>

        <section className="rounded-2xl border border-stone-border bg-stone-surface p-6 shadow-xs sm:p-8">
          <h1 className="text-2xl font-bold text-stone-ink sm:text-3xl">
            Sueldos mensuales del hogar
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-muted">
            Ingresa el sueldo líquido de cada integrante en CLP para calcular tu saldo disponible
            mes a mes. Puedes editarlos cuando quieras en <strong>Mi Nido</strong>.
          </p>

          <div className="mt-6">
            <HouseholdIncomesForm
              members={members}
              currentUserId={user?.id}
              submitLabel="Guardar y comenzar"
              onSave={updateHouseholdIncomes}
              onSaved={() => navigate('/', { replace: true })}
            />
          </div>

          <div className="mt-4 text-right">
            <button
              type="button"
              onClick={() => void handleSkip()}
              className="text-xs font-semibold text-stone-muted underline underline-offset-4 hover:text-stone-ink"
            >
              Configurar sueldos más tarde
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
